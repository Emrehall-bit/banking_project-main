using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WebApplication2.Data;
using WebApplication2.Models;

namespace WebApplication2.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly BankingDbContext _context;

        public AdminController(BankingDbContext context)
        {
            _context = context;
        }

        // 1. SİSTEM LOGLARI
        [HttpGet("logs")]
        public IActionResult GetSystemLogs()
        {
            var logs = _context.SecurityLogs
                               .Include(l => l.User)
                               .OrderByDescending(l => l.Timestamp)
                               .Select(l => new
                               {
                                   id = l.Id,
                                   user = l.User != null
                                        ? (l.User.FullName ?? l.User.Username)
                                        : "Silinmiş Kullanıcı",
                                   action = l.Action,
                                   details = l.Details,
                                   date = l.Timestamp.AddHours(3)
                               })
                               .ToList();

            return Ok(logs);
        }

        // 2. TÜM PARA TRANSFERLERİ
        [HttpGet("all-transactions")]
        public IActionResult GetAllTransactions()
        {
            var transactions = _context.TransactionHistories
                .Include(t => t.FromAccount).ThenInclude(a => a.User)
                .Include(t => t.ToAccount).ThenInclude(a => a.User)
                .OrderByDescending(t => t.TransactionDate)
                .Select(t => new
                {
                    id = t.Id,
                    date = t.TransactionDate.AddHours(3),
                    amount = t.Amount,

                    sender = (t.FromAccount != null && t.FromAccount.User != null)
                             ? (t.FromAccount.User.FullName ?? t.FromAccount.User.Username)
                             : "ATM / Para Yatırma",

                    senderAccount = t.FromAccount != null
                                    ? t.FromAccount.AccountNumber
                                    : "-",

                    receiver = (t.ToAccount != null && t.ToAccount.User != null)
                               ? (t.ToAccount.User.FullName ?? t.ToAccount.User.Username)
                               : "ATM / Para Çekme",

                    receiverAccount = t.ToAccount != null
                                      ? t.ToAccount.AccountNumber
                                      : "-"
                })
                .ToList();

            return Ok(transactions);
        }

        // 3. TÜM KULLANICILAR (ADMIN PANEL)
        [HttpGet("users")]
        public IActionResult GetUsers()
        {
            var users = _context.Users
                .OrderBy(u => u.Id)
                .Select(u => new
                {
                    id = u.Id,
                    username = u.Username,
                    fullName = u.FullName,
                    email = u.Email,
                    role = u.Role,
                    isBanned = u.IsBanned
                })
                .ToList();

            return Ok(users);
        }

        // 4. KULLANICI BAN / UNBAN
        // POST: /api/Admin/users/5/ban?banned=true
        [HttpPost("users/{id}/ban")]
        public IActionResult SetBan(int id, [FromQuery] bool banned = true)
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);
            if (user == null)
                return NotFound("User not found.");

            // Admin kendini/başka admini banlayamasın (basic güvenlik)
            if (user.Role == "Admin")
                return BadRequest("Admin banlanamaz.");

            user.IsBanned = banned;
            _context.SaveChanges();

            return Ok(new
            {
                id = user.Id,
                username = user.Username,
                isBanned = user.IsBanned
            });
        }
    }
}
