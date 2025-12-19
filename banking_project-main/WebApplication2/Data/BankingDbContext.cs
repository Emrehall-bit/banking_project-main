using Microsoft.EntityFrameworkCore;
using WebApplication2.Models;

namespace WebApplication2.Data
{
    public class BankingDbContext : DbContext
    {
        public BankingDbContext(DbContextOptions<BankingDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<BankAccount> BankAccounts { get; set; }
        public DbSet<TransactionHistory> TransactionHistories { get; set; }
        public DbSet<SecurityLog> SecurityLogs { get; set; }
        public DbSet<LoanApplication> LoanApplications { get; set; }
        public DbSet<Card> Cards { get; set; }
        public DbSet<ScheduledTransfer> ScheduledTransfers { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // --- 1. USER - BANKACCOUNT İLİŞKİSİ (Bire-Çok) ---
            modelBuilder.Entity<BankAccount>()
                .HasOne(b => b.User) 
                .WithMany(u => u.BankAccounts) 
                .HasForeignKey(b => b.UserId)
                .IsRequired(); // Bir hesabın mutlaka bir sahibi olmalı

            // --- 2. TRANSACTION - GÖNDEREN HESAP (Opsiyonel) ---
            // Admin para yatırdığında gönderen hesap yoktur (NULL).
            modelBuilder.Entity<TransactionHistory>()
                .HasOne(t => t.FromAccount)
                .WithMany()
                .HasForeignKey(t => t.FromAccountId)
                .OnDelete(DeleteBehavior.Restrict)
                .IsRequired(false); // 🚨 KRİTİK: false yaptık (Boş olabilir)

            // --- 3. TRANSACTION - ALICI HESAP (Opsiyonel) ---
            // Admin para çektiğinde alıcı hesap yoktur (NULL).
            modelBuilder.Entity<TransactionHistory>()
                .HasOne(t => t.ToAccount)
                .WithMany()
                .HasForeignKey(t => t.ToAccountId)
                .OnDelete(DeleteBehavior.Restrict)
                .IsRequired(false); // 🚨 KRİTİK: false yaptık (Boş olabilir)

            // --- 4. SCHEDULED TRANSFER - GÖNDEREN HESAP ---
            modelBuilder.Entity<ScheduledTransfer>()
                .HasOne(st => st.FromAccount)
                .WithMany()
                .HasForeignKey(st => st.FromAccountId)
                .OnDelete(DeleteBehavior.Restrict)
                .IsRequired();

            // --- 5. SCHEDULED TRANSFER - ALICI HESAP ---
            modelBuilder.Entity<ScheduledTransfer>()
                .HasOne(st => st.ToAccount)
                .WithMany()
                .HasForeignKey(st => st.ToAccountId)
                .OnDelete(DeleteBehavior.Restrict)
                .IsRequired();

            base.OnModelCreating(modelBuilder);
        }
    }
}