using Microsoft.EntityFrameworkCore;
using HotelSystem.Api.Models;

namespace HotelSystem.Api.Data
{
    public class HotelDbContext : DbContext
    {
        public HotelDbContext(DbContextOptions<HotelDbContext> options) : base(options)
        {
        }

        public DbSet<Room> Rooms => Set<Room>();
        public DbSet<Guest> Guests => Set<Guest>();
        public DbSet<Stay> Stays => Set<Stay>();
        public DbSet<StayConsumption> StayConsumptions => Set<StayConsumption>();
        public DbSet<AccessLog> AccessLogs => Set<AccessLog>();
        public DbSet<Delivery> Deliveries => Set<Delivery>();
        public DbSet<Operator> Operators => Set<Operator>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure decimal precision for DailyRate and Value
            modelBuilder.Entity<Room>()
                .Property(r => r.DailyRate)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Stay>()
                .Property(s => s.TotalPaid)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<StayConsumption>()
                .Property(c => c.Value)
                .HasColumnType("decimal(18,2)");

            // Setup relationships
            modelBuilder.Entity<Stay>()
                .HasOne(s => s.Room)
                .WithMany()
                .HasForeignKey(s => s.RoomId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Stay>()
                .HasOne(s => s.Guest)
                .WithMany()
                .HasForeignKey(s => s.GuestId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<AccessLog>()
                .HasOne(l => l.Room)
                .WithMany()
                .HasForeignKey(l => l.RoomId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Delivery>()
                .HasOne(d => d.Guest)
                .WithMany()
                .HasForeignKey(d => d.GuestId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Delivery>()
                .HasOne(d => d.Room)
                .WithMany()
                .HasForeignKey(d => d.RoomId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
