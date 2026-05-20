using System;
using System.Linq;
using HotelSystem.Api.Models;

namespace HotelSystem.Api.Data
{
    public static class DbInitializer
    {
        public static void Initialize(HotelDbContext context)
        {
            // Ensure database is created
            context.Database.EnsureCreated();

            // Look for any rooms.
            if (context.Rooms.Any())
            {
                return;   // DB has been seeded
            }

            // 1. Seed Rooms (12 quartos de várias categorias e status)
            var rooms = new Room[]
            {
                new() { Number = "101", Category = "Standard", DailyRate = 120.00m, Status = "Available" },
                new() { Number = "102", Category = "Standard", DailyRate = 120.00m, Status = "Available" },
                new() { Number = "103", Category = "Standard", DailyRate = 120.00m, Status = "Cleaning" },
                new() { Number = "104", Category = "Standard", DailyRate = 120.00m, Status = "Maintenance" },
                new() { Number = "201", Category = "Deluxe", DailyRate = 180.00m, Status = "Occupied" },
                new() { Number = "202", Category = "Deluxe", DailyRate = 180.00m, Status = "Available" },
                new() { Number = "203", Category = "Deluxe", DailyRate = 180.00m, Status = "Cleaning" },
                new() { Number = "204", Category = "Deluxe", DailyRate = 180.00m, Status = "Available" },
                new() { Number = "301", Category = "Suite Executive", DailyRate = 280.00m, Status = "Occupied" },
                new() { Number = "302", Category = "Suite Executive", DailyRate = 280.00m, Status = "Available" },
                new() { Number = "401", Category = "Suite Presidencial", DailyRate = 650.00m, Status = "Occupied" },
                new() { Number = "402", Category = "Suite Presidencial", DailyRate = 650.00m, Status = "Available" }
            };

            context.Rooms.AddRange(rooms);
            context.SaveChanges();

            // 2. Seed Guests (8 hóspedes diversos)
            var guests = new Guest[]
            {
                new() { Name = "Carlos Eduardo Santos", CPF = "123.456.789-00", Email = "carlos.santos@email.com", Phone = "(31) 98765-4321", Address = "Rua das Flores, 123, Belo Horizonte - MG", CarPlate = "ABC-1234" },
                new() { Name = "Ana Maria Oliveira", CPF = "234.567.890-11", Email = "ana.oliveira@email.com", Phone = "(31) 97654-3210", Address = "Av. do Contorno, 4567, Savassi, Belo Horizonte - MG", CarPlate = "XYZ-9876" },
                new() { Name = "Roberto Ferreira Lima", CPF = "345.678.901-22", Email = "roberto.lima@email.com", Phone = "(11) 96543-2109", Address = "Alameda Lorena, 890, São Paulo - SP", CarPlate = "MNO-5678" },
                new() { Name = "Juliana Souza Costa", CPF = "456.789.012-33", Email = "juliana.costa@email.com", Phone = "(21) 95432-1098", Address = "Av. Atlântica, 1200, Rio de Janeiro - RJ", CarPlate = "JKL-3456" },
                new() { Name = "Marcos Vinicius Rezende", CPF = "567.890.123-44", Email = "marcos.rezende@email.com", Phone = "(31) 94321-0987", Address = "Rua Bahia, 500, Belo Horizonte - MG", CarPlate = "EFG-8901" },
                new() { Name = "Mariana Silva Azevedo", CPF = "678.901.234-55", Email = "mariana.azevedo@email.com", Phone = "(11) 93210-9876", Address = "Av. Paulista, 1500, São Paulo - SP", CarPlate = "HTY-4567" },
                new() { Name = "Lucas Martins Rocha", CPF = "789.012.345-66", Email = "lucas.rocha@email.com", Phone = "(19) 92109-8765", Address = "Rua Barão de Jaguara, 789, Campinas - SP", CarPlate = "KIP-8822" },
                new() { Name = "Beatriz Alves Fonseca", CPF = "890.123.456-77", Email = "beatriz.fonseca@email.com", Phone = "(21) 91098-7654", Address = "Rua Pinheiro Machado, 45, Rio de Janeiro - RJ", CarPlate = "" }
            };

            context.Guests.AddRange(guests);
            context.SaveChanges();

            // Resgatar referências para lançar as hospedagens
            var guestCarlos = context.Guests.First(g => g.CPF == "123.456.789-00");
            var guestAna = context.Guests.First(g => g.CPF == "234.567.890-11");
            var guestRoberto = context.Guests.First(g => g.CPF == "345.678.901-22");
            var guestMariana = context.Guests.First(g => g.CPF == "678.901.234-55");
            var guestLucas = context.Guests.First(g => g.CPF == "789.012.345-66");

            var room201 = context.Rooms.First(r => r.Number == "201");
            var room202 = context.Rooms.First(r => r.Number == "202");
            var room301 = context.Rooms.First(r => r.Number == "301");
            var room401 = context.Rooms.First(r => r.Number == "401");
            var room102 = context.Rooms.First(r => r.Number == "102");

            // 3. Seed Hospedagens (3 Ativas e 2 Concluídas com contas fechadas)
            var stay1 = new Stay
            {
                RoomId = room201.Id,
                GuestId = guestCarlos.Id,
                CheckInDate = DateTime.Now.AddDays(-3),
                ExpectedCheckOutDate = DateTime.Now.AddDays(2),
                Status = "Active",
                TotalPaid = 0m
            };

            var stay2 = new Stay
            {
                RoomId = room301.Id,
                GuestId = guestRoberto.Id,
                CheckInDate = DateTime.Now.AddDays(-1),
                ExpectedCheckOutDate = DateTime.Now.AddDays(4),
                Status = "Active",
                TotalPaid = 0m
            };

            var stay3 = new Stay
            {
                RoomId = room401.Id,
                GuestId = guestMariana.Id,
                CheckInDate = DateTime.Now.AddDays(-2),
                ExpectedCheckOutDate = DateTime.Now.AddDays(3),
                Status = "Active",
                TotalPaid = 0m
            };

            var stay4 = new Stay
            {
                RoomId = room202.Id,
                GuestId = guestAna.Id,
                CheckInDate = DateTime.Now.AddDays(-7),
                ExpectedCheckOutDate = DateTime.Now.AddDays(-4),
                ActualCheckOutDate = DateTime.Now.AddDays(-4),
                Status = "Completed",
                TotalPaid = 650.00m // 3 diárias (540m) + 110m de consumo
            };

            var stay5 = new Stay
            {
                RoomId = room102.Id,
                GuestId = guestLucas.Id,
                CheckInDate = DateTime.Now.AddDays(-5),
                ExpectedCheckOutDate = DateTime.Now.AddDays(-2),
                ActualCheckOutDate = DateTime.Now.AddDays(-2),
                Status = "Completed",
                TotalPaid = 420.00m // 3 diárias (360m) + 60m de consumo
            };

            context.Stays.AddRange(stay1, stay2, stay3, stay4, stay5);
            context.SaveChanges();

            // 4. Seed Consumos das Estadias (Ativas e Concluídas)
            context.StayConsumptions.AddRange(
                // Consumos do Carlos (Stay 1)
                new StayConsumption { StayId = stay1.Id, Description = "Refrigerante Lata (Frigobar)", Value = 7.50m, Date = DateTime.Now.AddDays(-2) },
                new StayConsumption { StayId = stay1.Id, Description = "Batata Pringles (Frigobar)", Value = 15.00m, Date = DateTime.Now.AddDays(-2) },
                new StayConsumption { StayId = stay1.Id, Description = "Serviço de Lavanderia (Terno)", Value = 45.00m, Date = DateTime.Now.AddDays(-1) },

                // Consumos do Roberto (Stay 2)
                new StayConsumption { StayId = stay2.Id, Description = "Vinho Tinto Cabernet Franc (Adega)", Value = 120.00m, Date = DateTime.Now.AddHours(-12) },
                new StayConsumption { StayId = stay2.Id, Description = "Jantar Executivo Filé Mignon", Value = 85.00m, Date = DateTime.Now.AddHours(-10) },

                // Consumos da Mariana (Stay 3)
                new StayConsumption { StayId = stay3.Id, Description = "Garrafa de Champagne Veuve Clicquot", Value = 350.00m, Date = DateTime.Now.AddDays(-2) },
                new StayConsumption { StayId = stay3.Id, Description = "Massagem Relaxante no Spa", Value = 250.00m, Date = DateTime.Now.AddDays(-1) },
                new StayConsumption { StayId = stay3.Id, Description = "Café da Manhã Premium no Quarto", Value = 80.00m, Date = DateTime.Now.AddHours(-2) },

                // Consumos das estadias já concluídas para bater com os totais pagos
                new StayConsumption { StayId = stay4.Id, Description = "Snacks diversos (Frigobar)", Value = 40.00m, Date = DateTime.Now.AddDays(-6) },
                new StayConsumption { StayId = stay4.Id, Description = "Almoço Executivo de Quarto", Value = 70.00m, Date = DateTime.Now.AddDays(-5) },
                new StayConsumption { StayId = stay5.Id, Description = "Água Mineral com Gás x2", Value = 6.00m, Date = DateTime.Now.AddDays(-4) },
                new StayConsumption { StayId = stay5.Id, Description = "Club Sandwich no Bar da Piscina", Value = 54.00m, Date = DateTime.Now.AddDays(-3) }
            );

            // 5. Seed Acessos na Portaria (Controlando fluxo real do hotel)
            context.AccessLogs.AddRange(
                // Logs de estadias passadas
                new AccessLog { Name = "Ana Maria Oliveira", CPF = "234.567.890-11", Role = "Guest", RoomId = room202.Id, Purpose = "Entrada do hóspede - Check-in realizado", PlateNumber = "XYZ-9876", EntryTime = DateTime.Now.AddDays(-7), ExitTime = DateTime.Now.AddDays(-7).AddMinutes(10) },
                new AccessLog { Name = "Lucas Martins Rocha", CPF = "789.012.345-66", Role = "Guest", RoomId = room102.Id, Purpose = "Saída definitiva do hóspede - Check-out realizado", PlateNumber = "KIP-8822", EntryTime = DateTime.Now.AddDays(-2).AddMinutes(-5), ExitTime = DateTime.Now.AddDays(-2) },

                // Acesso de Visitante ativo
                new AccessLog
                {
                    Name = "Marcos Vinicius Rezende",
                    CPF = "567.890.123-44",
                    Role = "Visitor",
                    RoomId = room201.Id,
                    Purpose = "Reunião de negócios com hóspede Carlos Santos",
                    PlateNumber = "EFG-8901",
                    EntryTime = DateTime.Now.AddHours(-6),
                    ExitTime = DateTime.Now.AddHours(-3)
                },
                // Hóspede que saiu para passear/trabalhar e voltou
                new AccessLog
                {
                    Name = "Carlos Eduardo Santos",
                    CPF = "123.456.789-00",
                    Role = "Guest",
                    RoomId = room201.Id,
                    Purpose = "Retorno de passeio externo",
                    PlateNumber = "ABC-1234",
                    EntryTime = DateTime.Now.AddHours(-4),
                    ExitTime = null // Ainda está dentro do hotel
                },
                // Prestador de serviço externo concluído
                new AccessLog
                {
                    Name = "Paulo Henrique Lima",
                    CPF = "987.654.321-99",
                    Role = "Provider",
                    RoomId = null,
                    Purpose = "Manutenção corretiva nos elevadores do Bloco A",
                    PlateNumber = "FLT-9090",
                    EntryTime = DateTime.Now.AddHours(-5),
                    ExitTime = DateTime.Now.AddHours(-2)
                },
                // Outro hóspede ativo entrando
                new AccessLog
                {
                    Name = "Mariana Silva Azevedo",
                    CPF = "678.901.234-55",
                    Role = "Guest",
                    RoomId = room401.Id,
                    Purpose = "Entrada principal",
                    PlateNumber = "HTY-4567",
                    EntryTime = DateTime.Now.AddHours(-1),
                    ExitTime = null // Ainda está dentro do hotel
                },
                // Funcionário em turno ativo
                new AccessLog
                {
                    Name = "Fernando Costa Mendes",
                    CPF = "321.654.987-12",
                    Role = "Employee",
                    RoomId = null,
                    Purpose = "Início de turno da gerência da tarde",
                    PlateNumber = "",
                    EntryTime = DateTime.Now.AddHours(-8),
                    ExitTime = null // Em turno ativo
                }
            );

            // 6. Seed Encomendas (Pendentes e Entregues)
            context.Deliveries.AddRange(
                new Delivery
                {
                    GuestId = guestRoberto.Id,
                    RoomId = room301.Id,
                    Description = "Contrato de Venda de Imóveis (Sedex Urgente)",
                    Carrier = "Correios",
                    ReceivedDate = DateTime.Now.AddHours(-12),
                    PickedUpDate = null,
                    Status = "Pending"
                },
                new Delivery
                {
                    GuestId = guestCarlos.Id,
                    RoomId = room201.Id,
                    Description = "Smartwatch Apple Watch (Caixa Parda)",
                    Carrier = "Loggi / Amazon",
                    ReceivedDate = DateTime.Now.AddDays(-2),
                    PickedUpDate = DateTime.Now.AddDays(-1),
                    Status = "Delivered"
                },
                new Delivery
                {
                    GuestId = guestMariana.Id,
                    RoomId = room401.Id,
                    Description = "Carregador Portátil & Headset Premium",
                    Carrier = "DHL Express / Mercado Livre",
                    ReceivedDate = DateTime.Now.AddHours(-2),
                    PickedUpDate = null,
                    Status = "Pending"
                },
                new Delivery
                {
                    GuestId = guestAna.Id,
                    RoomId = room202.Id,
                    Description = "Medicamentos controlados (Envelope Térmico)",
                    Carrier = "Rappi / Drogasil",
                    ReceivedDate = DateTime.Now.AddDays(-6),
                    PickedUpDate = DateTime.Now.AddDays(-6).AddHours(2),
                    Status = "Delivered"
                }
            );

            context.SaveChanges();

            // 7. Seed Operators
            var operators = new Operator[]
            {
                new() { Name = "Gerente Administrador", Username = "admin", Password = "admin123", Role = "Admin" },
                new() { Name = "Operador Recepção", Username = "operador", Password = "operador123", Role = "Operator" }
            };

            context.Operators.AddRange(operators);
            context.SaveChanges();
        }
    }
}
