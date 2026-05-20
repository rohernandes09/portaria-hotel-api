using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HotelSystem.Api.Data;
using HotelSystem.Api.Models;
using HotelSystem.Api.DTOs;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace HotelSystem.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OperatorsController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public OperatorsController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponseDto>> Login([FromBody] LoginDto loginDto)
        {
            if (loginDto == null || string.IsNullOrWhiteSpace(loginDto.Username) || string.IsNullOrWhiteSpace(loginDto.Password))
            {
                return BadRequest(new LoginResponseDto { Success = false, Message = "Usuário e senha são obrigatórios." });
            }

            var op = await _context.Operators
                .FirstOrDefaultAsync(o => o.Username.ToLower() == loginDto.Username.ToLower());

            if (op == null || op.Password != loginDto.Password) // Plain text passwords for simplicity
            {
                return Unauthorized(new LoginResponseDto { Success = false, Message = "Usuário ou senha incorretos." });
            }

            return Ok(new LoginResponseDto
            {
                Success = true,
                Message = "Login realizado com sucesso!",
                Operator = new OperatorDto
                {
                    Id = op.Id,
                    Name = op.Name,
                    Username = op.Username,
                    Role = op.Role
                }
            });
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<OperatorDto>>> GetOperators()
        {
            var operators = await _context.Operators
                .Select(o => new OperatorDto
                {
                    Id = o.Id,
                    Name = o.Name,
                    Username = o.Username,
                    Role = o.Role
                })
                .ToListAsync();

            return Ok(operators);
        }

        [HttpPost]
        public async Task<ActionResult<OperatorDto>> CreateOperator([FromBody] OperatorCreateDto createDto)
        {
            if (createDto == null || string.IsNullOrWhiteSpace(createDto.Username) || string.IsNullOrWhiteSpace(createDto.Password))
            {
                return BadRequest("Dados inválidos para a criação do operador.");
            }

            var exists = await _context.Operators.AnyAsync(o => o.Username.ToLower() == createDto.Username.ToLower());
            if (exists)
            {
                return BadRequest("Este nome de usuário já está sendo utilizado.");
            }

            var op = new Operator
            {
                Name = createDto.Name,
                Username = createDto.Username,
                Password = createDto.Password,
                Role = createDto.Role
            };

            _context.Operators.Add(op);
            await _context.SaveChangesAsync();

            return Ok(new OperatorDto
            {
                Id = op.Id,
                Name = op.Name,
                Username = op.Username,
                Role = op.Role
            });
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteOperator(int id)
        {
            var op = await _context.Operators.FindAsync(id);
            if (op == null)
            {
                return NotFound("Operador não encontrado.");
            }

            // Prevent deleting the main admin account to avoid lockout
            if (op.Username.ToLower() == "admin")
            {
                return BadRequest("Não é possível excluir o usuário administrador principal.");
            }

            _context.Operators.Remove(op);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
