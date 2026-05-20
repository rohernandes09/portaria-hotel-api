using System;
using System.Collections.Generic;

namespace HotelSystem.Api.DTOs
{
    public class GuestDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CPF { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string CarPlate { get; set; } = string.Empty;
    }

    public class GuestCreateDto
    {
        public string Name { get; set; } = string.Empty;
        public string CPF { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string CarPlate { get; set; } = string.Empty;
    }

    public class RoomDto
    {
        public int Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public decimal DailyRate { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class RoomUpdateDto
    {
        public string Status { get; set; } = string.Empty;
    }

    public class StayDto
    {
        public int Id { get; set; }
        public int RoomId { get; set; }
        public RoomDto? Room { get; set; }
        public int GuestId { get; set; }
        public GuestDto? Guest { get; set; }
        public DateTime CheckInDate { get; set; }
        public DateTime ExpectedCheckOutDate { get; set; }
        public DateTime? ActualCheckOutDate { get; set; }
        public decimal TotalPaid { get; set; }
        public string Status { get; set; } = string.Empty;
        public List<StayConsumptionDto> Consumptions { get; set; } = new();
        public decimal CurrentBillTotal { get; set; }
    }

    public class StayCreateDto
    {
        public int RoomId { get; set; }
        public int GuestId { get; set; }
        public DateTime ExpectedCheckOutDate { get; set; }
    }

    public class StayConsumptionDto
    {
        public int Id { get; set; }
        public int StayId { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Value { get; set; }
        public DateTime Date { get; set; }
    }

    public class StayConsumptionCreateDto
    {
        public string Description { get; set; } = string.Empty;
        public decimal Value { get; set; }
    }

    public class AccessLogDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CPF { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public int? RoomId { get; set; }
        public RoomDto? Room { get; set; }
        public string Purpose { get; set; } = string.Empty;
        public string PlateNumber { get; set; } = string.Empty;
        public DateTime EntryTime { get; set; }
        public DateTime? ExitTime { get; set; }
    }

    public class AccessLogCreateDto
    {
        public string Name { get; set; } = string.Empty;
        public string CPF { get; set; } = string.Empty;
        public string Role { get; set; } = "Visitor"; // "Guest", "Visitor", "Employee", "Provider"
        public int? RoomId { get; set; }
        public string Purpose { get; set; } = string.Empty;
        public string PlateNumber { get; set; } = string.Empty;
    }

    public class DeliveryDto
    {
        public int Id { get; set; }
        public int GuestId { get; set; }
        public GuestDto? Guest { get; set; }
        public int RoomId { get; set; }
        public RoomDto? Room { get; set; }
        public string Description { get; set; } = string.Empty;
        public string Carrier { get; set; } = string.Empty;
        public DateTime ReceivedDate { get; set; }
        public DateTime? PickedUpDate { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class DeliveryCreateDto
    {
        public int GuestId { get; set; }
        public int RoomId { get; set; }
        public string Description { get; set; } = string.Empty;
        public string Carrier { get; set; } = string.Empty;
    }

    public class DashboardStatsDto
    {
        public int TotalRooms { get; set; }
        public int AvailableRooms { get; set; }
        public int OccupiedRooms { get; set; }
        public int CleaningRooms { get; set; }
        public int MaintenanceRooms { get; set; }
        public int ActiveGuests { get; set; }
        public int PendingCheckinsToday { get; set; }
        public int PendingCheckoutsToday { get; set; }
        public int PendingDeliveries { get; set; }
        public List<AccessLogDto> RecentAccessLogs { get; set; } = new();
    }

    public class OperatorDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }

    public class OperatorCreateDto
    {
        public string Name { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = "Operator";
    }

    public class LoginDto
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponseDto
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public OperatorDto? Operator { get; set; }
    }
}
