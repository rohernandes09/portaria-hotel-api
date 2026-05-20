using System;
using System.Collections.Generic;

namespace HotelSystem.Api.Models
{
    public class Room
    {
        public int Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty; // "Standard", "Deluxe", "Suite Master"
        public decimal DailyRate { get; set; }
        public string Status { get; set; } = "Available"; // "Available", "Occupied", "Cleaning", "Maintenance"
    }

    public class Guest
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CPF { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string CarPlate { get; set; } = string.Empty;
    }

    public class Stay
    {
        public int Id { get; set; }
        public int RoomId { get; set; }
        public virtual Room? Room { get; set; }
        public int GuestId { get; set; }
        public virtual Guest? Guest { get; set; }
        public DateTime CheckInDate { get; set; }
        public DateTime ExpectedCheckOutDate { get; set; }
        public DateTime? ActualCheckOutDate { get; set; }
        public decimal TotalPaid { get; set; }
        public string Status { get; set; } = "Active"; // "Active", "Completed", "Cancelled"
        
        public virtual ICollection<StayConsumption> Consumptions { get; set; } = new List<StayConsumption>();
    }

    public class StayConsumption
    {
        public int Id { get; set; }
        public int StayId { get; set; }
        public string Description { get; set; } = string.Empty;
        public decimal Value { get; set; }
        public DateTime Date { get; set; }
    }

    public class AccessLog
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string CPF { get; set; } = string.Empty;
        public string Role { get; set; } = "Visitor"; // "Guest", "Visitor", "Employee", "Provider"
        public int? RoomId { get; set; }
        public virtual Room? Room { get; set; }
        public string Purpose { get; set; } = string.Empty;
        public string PlateNumber { get; set; } = string.Empty;
        public DateTime EntryTime { get; set; }
        public DateTime? ExitTime { get; set; }
    }

    public class Delivery
    {
        public int Id { get; set; }
        public int GuestId { get; set; }
        public virtual Guest? Guest { get; set; }
        public int RoomId { get; set; }
        public virtual Room? Room { get; set; }
        public string Description { get; set; } = string.Empty;
        public string Carrier { get; set; } = string.Empty; // "Correios", "FedEx", "DHL", etc.
        public DateTime ReceivedDate { get; set; }
        public DateTime? PickedUpDate { get; set; }
        public string Status { get; set; } = "Pending"; // "Pending", "Delivered"
    }

    public class Operator
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = "Operator"; // "Admin", "Operator"
    }
}
