using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HotelSystem.Api.Data;
using HotelSystem.Api.Models;
using HotelSystem.Api.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HotelSystem.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public DashboardController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<DashboardStatsDto>> GetStats()
        {
            var rooms = await _context.Rooms.ToListAsync();
            var activeStays = await _context.Stays
                .Include(s => s.Guest)
                .Where(s => s.Status == "Active")
                .ToListAsync();

            var today = DateTime.Today;
            
            var stats = new DashboardStatsDto
            {
                TotalRooms = rooms.Count,
                AvailableRooms = rooms.Count(r => r.Status == "Available"),
                OccupiedRooms = rooms.Count(r => r.Status == "Occupied"),
                CleaningRooms = rooms.Count(r => r.Status == "Cleaning"),
                MaintenanceRooms = rooms.Count(r => r.Status == "Maintenance"),
                ActiveGuests = activeStays.Count,
                PendingCheckinsToday = 0, // In a full reservation system this would count scheduled bookings.
                PendingCheckoutsToday = activeStays.Count(s => s.ExpectedCheckOutDate.Date == today),
                PendingDeliveries = await _context.Deliveries.CountAsync(d => d.Status == "Pending"),
                RecentAccessLogs = await _context.AccessLogs
                    .Include(l => l.Room)
                    .OrderByDescending(l => l.EntryTime)
                    .Take(5)
                    .Select(l => new AccessLogDto
                    {
                        Id = l.Id,
                        Name = l.Name,
                        CPF = l.CPF,
                        Role = l.Role,
                        RoomId = l.RoomId,
                        Room = l.Room != null ? new RoomDto
                        {
                            Id = l.Room.Id,
                            Number = l.Room.Number,
                            Category = l.Room.Category,
                            DailyRate = l.Room.DailyRate,
                            Status = l.Room.Status
                        } : null,
                        Purpose = l.Purpose,
                        PlateNumber = l.PlateNumber,
                        EntryTime = l.EntryTime,
                        ExitTime = l.ExitTime
                    })
                    .ToListAsync()
            };

            return Ok(stats);
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class GuestsController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public GuestsController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<GuestDto>>> GetGuests([FromQuery] string? search)
        {
            var query = _context.Guests.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var lowerSearch = search.ToLower();
                query = query.Where(g => g.Name.ToLower().Contains(lowerSearch) || 
                                         g.CPF.Contains(search) || 
                                         g.Phone.Contains(search));
            }

            return await query
                .Select(g => new GuestDto
                {
                    Id = g.Id,
                    Name = g.Name,
                    CPF = g.CPF,
                    Email = g.Email,
                    Phone = g.Phone,
                    Address = g.Address,
                    CarPlate = g.CarPlate
                })
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<GuestDto>> GetGuest(int id)
        {
            var guest = await _context.Guests.FindAsync(id);
            if (guest == null) return NotFound(new { message = "Hóspede não encontrado." });

            return Ok(new GuestDto
            {
                Id = guest.Id,
                Name = guest.Name,
                CPF = guest.CPF,
                Email = guest.Email,
                Phone = guest.Phone,
                Address = guest.Address,
                CarPlate = guest.CarPlate
            });
        }

        [HttpPost]
        public async Task<ActionResult<GuestDto>> CreateGuest(GuestCreateDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.CPF))
            {
                return BadRequest(new { message = "Nome e CPF são obrigatórios." });
            }

            var existing = await _context.Guests.AnyAsync(g => g.CPF == dto.CPF);
            if (existing) return BadRequest(new { message = "Já existe um hóspede cadastrado com este CPF." });

            var guest = new Guest
            {
                Name = dto.Name,
                CPF = dto.CPF,
                Email = dto.Email,
                Phone = dto.Phone,
                Address = dto.Address,
                CarPlate = dto.CarPlate
            };

            _context.Guests.Add(guest);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetGuest), new { id = guest.Id }, new GuestDto
            {
                Id = guest.Id,
                Name = guest.Name,
                CPF = guest.CPF,
                Email = guest.Email,
                Phone = guest.Phone,
                Address = guest.Address,
                CarPlate = guest.CarPlate
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateGuest(int id, GuestCreateDto dto)
        {
            var guest = await _context.Guests.FindAsync(id);
            if (guest == null) return NotFound(new { message = "Hóspede não encontrado." });

            guest.Name = dto.Name;
            guest.CPF = dto.CPF;
            guest.Email = dto.Email;
            guest.Phone = dto.Phone;
            guest.Address = dto.Address;
            guest.CarPlate = dto.CarPlate;

            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteGuest(int id)
        {
            var guest = await _context.Guests.FindAsync(id);
            if (guest == null) return NotFound(new { message = "Hóspede não encontrado." });

            var hasStays = await _context.Stays.AnyAsync(s => s.GuestId == id);
            if (hasStays) return BadRequest(new { message = "Não é possível excluir o hóspede pois ele possui histórico de hospedagem." });

            _context.Guests.Remove(guest);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class RoomsController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public RoomsController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<RoomDto>>> GetRooms()
        {
            return await _context.Rooms
                .Select(r => new RoomDto
                {
                    Id = r.Id,
                    Number = r.Number,
                    Category = r.Category,
                    DailyRate = r.DailyRate,
                    Status = r.Status
                })
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<RoomDto>> GetRoom(int id)
        {
            var room = await _context.Rooms.FindAsync(id);
            if (room == null) return NotFound(new { message = "Quarto não encontrado." });

            return Ok(new RoomDto
            {
                Id = room.Id,
                Number = room.Number,
                Category = room.Category,
                DailyRate = room.DailyRate,
                Status = room.Status
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateRoomStatus(int id, RoomUpdateDto dto)
        {
            var room = await _context.Rooms.FindAsync(id);
            if (room == null) return NotFound(new { message = "Quarto não encontrado." });

            var allowedStatus = new[] { "Available", "Occupied", "Cleaning", "Maintenance" };
            if (!allowedStatus.Contains(dto.Status))
            {
                return BadRequest(new { message = "Status inválido." });
            }

            room.Status = dto.Status;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class StaysController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public StaysController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<StayDto>>> GetStays([FromQuery] string? status)
        {
            var query = _context.Stays
                .Include(s => s.Room)
                .Include(s => s.Guest)
                .Include(s => s.Consumptions)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(s => s.Status == status);
            }

            var stays = await query.ToListAsync();

            return stays.Select(s => MapToDto(s)).ToList();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<StayDto>> GetStay(int id)
        {
            var stay = await _context.Stays
                .Include(s => s.Room)
                .Include(s => s.Guest)
                .Include(s => s.Consumptions)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (stay == null) return NotFound(new { message = "Hospedagem não encontrada." });

            return Ok(MapToDto(stay));
        }

        [HttpPost]
        public async Task<ActionResult<StayDto>> CheckIn(StayCreateDto dto)
        {
            var room = await _context.Rooms.FindAsync(dto.RoomId);
            if (room == null) return BadRequest(new { message = "Quarto não encontrado." });
            if (room.Status != "Available") return BadRequest(new { message = "O quarto não está disponível para Check-in." });

            var guest = await _context.Guests.FindAsync(dto.GuestId);
            if (guest == null) return BadRequest(new { message = "Hóspede não encontrado." });

            if (dto.ExpectedCheckOutDate <= DateTime.Now)
            {
                return BadRequest(new { message = "A data de check-out prevista deve ser no futuro." });
            }

            var stay = new Stay
            {
                RoomId = dto.RoomId,
                GuestId = dto.GuestId,
                CheckInDate = DateTime.Now,
                ExpectedCheckOutDate = dto.ExpectedCheckOutDate,
                Status = "Active"
            };

            // Update room status
            room.Status = "Occupied";

            // Add an entry gate log automatically for the check-in!
            var gateLog = new AccessLog
            {
                Name = guest.Name,
                CPF = guest.CPF,
                Role = "Guest",
                RoomId = room.Id,
                Purpose = "Entrada do hóspede - Check-in realizado",
                PlateNumber = guest.CarPlate,
                EntryTime = DateTime.Now
            };

            _context.Stays.Add(stay);
            _context.AccessLogs.Add(gateLog);
            await _context.SaveChangesAsync();

            // Reload to map correctly
            var savedStay = await _context.Stays
                .Include(s => s.Room)
                .Include(s => s.Guest)
                .Include(s => s.Consumptions)
                .FirstAsync(s => s.Id == stay.Id);

            return CreatedAtAction(nameof(GetStay), new { id = stay.Id }, MapToDto(savedStay));
        }

        [HttpPost("{id}/consumptions")]
        public async Task<ActionResult<StayConsumptionDto>> AddConsumption(int id, StayConsumptionCreateDto dto)
        {
            var stay = await _context.Stays.FindAsync(id);
            if (stay == null) return NotFound(new { message = "Hospedagem não encontrada." });
            if (stay.Status != "Active") return BadRequest(new { message = "Não é possível adicionar consumos a uma hospedagem finalizada ou cancelada." });

            if (string.IsNullOrWhiteSpace(dto.Description) || dto.Value <= 0)
            {
                return BadRequest(new { message = "Descrição é obrigatória e valor deve ser maior que zero." });
            }

            var consumption = new StayConsumption
            {
                StayId = id,
                Description = dto.Description,
                Value = dto.Value,
                Date = DateTime.Now
            };

            _context.StayConsumptions.Add(consumption);
            await _context.SaveChangesAsync();

            return Ok(new StayConsumptionDto
            {
                Id = consumption.Id,
                StayId = consumption.StayId,
                Description = consumption.Description,
                Value = consumption.Value,
                Date = consumption.Date
            });
        }

        [HttpDelete("consumptions/{id}")]
        public async Task<IActionResult> DeleteConsumption(int id)
        {
            var consumption = await _context.StayConsumptions.FindAsync(id);
            if (consumption == null) return NotFound(new { message = "Consumo não encontrado." });

            var stay = await _context.Stays.FindAsync(consumption.StayId);
            if (stay != null && stay.Status != "Active")
            {
                return BadRequest(new { message = "Não é possível remover consumos de uma hospedagem concluída." });
            }

            _context.StayConsumptions.Remove(consumption);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("{id}/checkout")]
        public async Task<IActionResult> CheckOut(int id)
        {
            var stay = await _context.Stays
                .Include(s => s.Room)
                .Include(s => s.Guest)
                .Include(s => s.Consumptions)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (stay == null) return NotFound(new { message = "Hospedagem não encontrada." });
            if (stay.Status != "Active") return BadRequest(new { message = "Esta hospedagem já foi encerrada." });

            var checkOutTime = DateTime.Now;
            stay.ActualCheckOutDate = checkOutTime;
            stay.Status = "Completed";

            // Calculate billing
            var nights = (int)Math.Ceiling((checkOutTime - stay.CheckInDate).TotalDays);
            if (nights <= 0) nights = 1; // Minimum 1 night charge

            var roomRateTotal = nights * stay.Room!.DailyRate;
            var consumptionsTotal = stay.Consumptions.Sum(c => c.Value);
            stay.TotalPaid = roomRateTotal + consumptionsTotal;

            // Set room to "Cleaning" so housekeepers know it needs cleaning
            stay.Room.Status = "Cleaning";

            // Add exit gate log automatically for the check-out!
            var gateLog = new AccessLog
            {
                Name = stay.Guest!.Name,
                CPF = stay.Guest.CPF,
                Role = "Guest",
                RoomId = stay.Room.Id,
                Purpose = "Saída definitiva do hóspede - Check-out realizado",
                PlateNumber = stay.Guest.CarPlate,
                EntryTime = checkOutTime.AddMinutes(-5),
                ExitTime = checkOutTime
            };

            _context.AccessLogs.Add(gateLog);
            await _context.SaveChangesAsync();

            return Ok(new { 
                message = "Check-out realizado com sucesso!", 
                nights, 
                roomRateTotal, 
                consumptionsTotal, 
                totalPaid = stay.TotalPaid 
            });
        }

        private static StayDto MapToDto(Stay s)
        {
            var nights = (int)Math.Ceiling(((s.ActualCheckOutDate ?? DateTime.Now) - s.CheckInDate).TotalDays);
            if (nights <= 0) nights = 1;

            var roomRateTotal = nights * (s.Room?.DailyRate ?? 0);
            var consumptionsTotal = s.Consumptions.Sum(c => c.Value);
            var currentBillTotal = roomRateTotal + consumptionsTotal;

            return new StayDto
            {
                Id = s.Id,
                RoomId = s.RoomId,
                Room = s.Room != null ? new RoomDto
                {
                    Id = s.Room.Id,
                    Number = s.Room.Number,
                    Category = s.Room.Category,
                    DailyRate = s.Room.DailyRate,
                    Status = s.Room.Status
                } : null,
                GuestId = s.GuestId,
                Guest = s.Guest != null ? new GuestDto
                {
                    Id = s.Guest.Id,
                    Name = s.Guest.Name,
                    CPF = s.Guest.CPF,
                    Email = s.Guest.Email,
                    Phone = s.Guest.Phone,
                    Address = s.Guest.Address,
                    CarPlate = s.Guest.CarPlate
                } : null,
                CheckInDate = s.CheckInDate,
                ExpectedCheckOutDate = s.ExpectedCheckOutDate,
                ActualCheckOutDate = s.ActualCheckOutDate,
                TotalPaid = s.TotalPaid > 0 ? s.TotalPaid : currentBillTotal,
                Status = s.Status,
                Consumptions = s.Consumptions.Select(c => new StayConsumptionDto
                {
                    Id = c.Id,
                    StayId = c.StayId,
                    Description = c.Description,
                    Value = c.Value,
                    Date = c.Date
                }).ToList(),
                CurrentBillTotal = currentBillTotal
            };
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class AccessLogsController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public AccessLogsController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AccessLogDto>>> GetLogs([FromQuery] string? search)
        {
            var query = _context.AccessLogs
                .Include(l => l.Room)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var lowerSearch = search.ToLower();
                query = query.Where(l => l.Name.ToLower().Contains(lowerSearch) || 
                                         l.CPF.Contains(search) || 
                                         l.PlateNumber.ToLower().Contains(lowerSearch));
            }

            var logs = await query
                .OrderByDescending(l => l.EntryTime)
                .ToListAsync();

            return logs.Select(l => new AccessLogDto
            {
                Id = l.Id,
                Name = l.Name,
                CPF = l.CPF,
                Role = l.Role,
                RoomId = l.RoomId,
                Room = l.Room != null ? new RoomDto
                {
                    Id = l.Room.Id,
                    Number = l.Room.Number,
                    Category = l.Room.Category,
                    DailyRate = l.Room.DailyRate,
                    Status = l.Room.Status
                } : null,
                Purpose = l.Purpose,
                PlateNumber = l.PlateNumber,
                EntryTime = l.EntryTime,
                ExitTime = l.ExitTime
            }).ToList();
        }

        [HttpPost]
        public async Task<ActionResult<AccessLogDto>> LogEntry(AccessLogCreateDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.CPF))
            {
                return BadRequest(new { message = "Nome e CPF são obrigatórios para registrar entrada." });
            }

            var log = new AccessLog
            {
                Name = dto.Name,
                CPF = dto.CPF,
                Role = dto.Role,
                RoomId = dto.RoomId,
                Purpose = dto.Purpose,
                PlateNumber = dto.PlateNumber,
                EntryTime = DateTime.Now
            };

            _context.AccessLogs.Add(log);
            await _context.SaveChangesAsync();

            var savedLog = await _context.AccessLogs
                .Include(l => l.Room)
                .FirstAsync(l => l.Id == log.Id);

            return Created("", new AccessLogDto
            {
                Id = savedLog.Id,
                Name = savedLog.Name,
                CPF = savedLog.CPF,
                Role = savedLog.Role,
                RoomId = savedLog.RoomId,
                Room = savedLog.Room != null ? new RoomDto
                {
                    Id = savedLog.Room.Id,
                    Number = savedLog.Room.Number,
                    Category = savedLog.Room.Category,
                    DailyRate = savedLog.Room.DailyRate,
                    Status = savedLog.Room.Status
                } : null,
                Purpose = savedLog.Purpose,
                PlateNumber = savedLog.PlateNumber,
                EntryTime = savedLog.EntryTime,
                ExitTime = savedLog.ExitTime
            });
        }

        [HttpPut("{id}/exit")]
        public async Task<IActionResult> LogExit(int id)
        {
            var log = await _context.AccessLogs.FindAsync(id);
            if (log == null) return NotFound(new { message = "Registro de acesso não encontrado." });
            if (log.ExitTime != null) return BadRequest(new { message = "Saída já registrada para este acesso." });

            log.ExitTime = DateTime.Now;
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }

    [ApiController]
    [Route("api/[controller]")]
    public class DeliveriesController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public DeliveriesController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<DeliveryDto>>> GetDeliveries([FromQuery] string? status)
        {
            var query = _context.Deliveries
                .Include(d => d.Guest)
                .Include(d => d.Room)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
            {
                query = query.Where(d => d.Status == status);
            }

            var deliveries = await query
                .OrderByDescending(d => d.ReceivedDate)
                .ToListAsync();

            return deliveries.Select(d => new DeliveryDto
            {
                Id = d.Id,
                GuestId = d.GuestId,
                Guest = d.Guest != null ? new GuestDto
                {
                    Id = d.Guest.Id,
                    Name = d.Guest.Name,
                    CPF = d.Guest.CPF,
                    Email = d.Guest.Email,
                    Phone = d.Guest.Phone,
                    Address = d.Guest.Address,
                    CarPlate = d.Guest.CarPlate
                } : null,
                RoomId = d.RoomId,
                Room = d.Room != null ? new RoomDto
                {
                    Id = d.Room.Id,
                    Number = d.Room.Number,
                    Category = d.Room.Category,
                    DailyRate = d.Room.DailyRate,
                    Status = d.Room.Status
                } : null,
                Description = d.Description,
                Carrier = d.Carrier,
                ReceivedDate = d.ReceivedDate,
                PickedUpDate = d.PickedUpDate,
                Status = d.Status
            }).ToList();
        }

        [HttpPost]
        public async Task<ActionResult<DeliveryDto>> CreateDelivery(DeliveryCreateDto dto)
        {
            var guest = await _context.Guests.FindAsync(dto.GuestId);
            if (guest == null) return BadRequest(new { message = "Hóspede destinatário não encontrado." });

            var room = await _context.Rooms.FindAsync(dto.RoomId);
            if (room == null) return BadRequest(new { message = "Quarto destinatário não encontrado." });

            if (string.IsNullOrWhiteSpace(dto.Description))
            {
                return BadRequest(new { message = "Descrição da encomenda é obrigatória." });
            }

            var delivery = new Delivery
            {
                GuestId = dto.GuestId,
                RoomId = dto.RoomId,
                Description = dto.Description,
                Carrier = dto.Carrier,
                ReceivedDate = DateTime.Now,
                Status = "Pending"
            };

            _context.Deliveries.Add(delivery);
            await _context.SaveChangesAsync();

            var saved = await _context.Deliveries
                .Include(d => d.Guest)
                .Include(d => d.Room)
                .FirstAsync(d => d.Id == delivery.Id);

            return Created("", new DeliveryDto
            {
                Id = saved.Id,
                GuestId = saved.GuestId,
                Guest = new GuestDto
                {
                    Id = saved.Guest!.Id,
                    Name = saved.Guest.Name,
                    CPF = saved.Guest.CPF,
                    Email = saved.Guest.Email,
                    Phone = saved.Guest.Phone,
                    Address = saved.Guest.Address,
                    CarPlate = saved.Guest.CarPlate
                },
                RoomId = saved.RoomId,
                Room = new RoomDto
                {
                    Id = saved.Room!.Id,
                    Number = saved.Room.Number,
                    Category = saved.Room.Category,
                    DailyRate = saved.Room.DailyRate,
                    Status = saved.Room.Status
                },
                Description = saved.Description,
                Carrier = saved.Carrier,
                ReceivedDate = saved.ReceivedDate,
                PickedUpDate = saved.PickedUpDate,
                Status = saved.Status
            });
        }

        [HttpPut("{id}/deliver")]
        public async Task<IActionResult> MarkAsDelivered(int id)
        {
            var delivery = await _context.Deliveries.FindAsync(id);
            if (delivery == null) return NotFound(new { message = "Encomenda não encontrada." });
            if (delivery.Status != "Pending") return BadRequest(new { message = "Esta encomenda já foi entregue ao destinatário." });

            delivery.PickedUpDate = DateTime.Now;
            delivery.Status = "Delivered";

            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
