namespace WebApplication2.Dtos
{
    // DTO for creating a new scheduled transfer
    public class CreateScheduledTransferDto
    {
        public string FromAccountNumber { get; set; }
        public string ToAccountNumber { get; set; }
        public decimal Amount { get; set; }
        public string Description { get; set; }
        public string Frequency { get; set; } // "Monthly", "Weekly", "Daily", "Yearly"
        public int? DayOfMonth { get; set; } // For monthly transfers (1-31)
        public int? DayOfWeek { get; set; } // For weekly transfers (0-6, 0=Sunday)
        public DateTime? EndDate { get; set; } // Optional end date
    }

    // DTO for updating an existing scheduled transfer
    public class UpdateScheduledTransferDto
    {
        public int Id { get; set; }
        public decimal Amount { get; set; }
        public string Description { get; set; }
        public string Frequency { get; set; }
        public int? DayOfMonth { get; set; }
        public int? DayOfWeek { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsActive { get; set; }
    }

    // DTO for viewing scheduled transfer details
    public class ScheduledTransferViewDto
    {
        public int Id { get; set; }
        public string FromAccountNumber { get; set; }
        public string FromAccountOwner { get; set; }
        public string ToAccountNumber { get; set; }
        public string ToAccountOwner { get; set; }
        public decimal Amount { get; set; }
        public string Description { get; set; }
        public string Frequency { get; set; }
        public string FrequencyDisplay { get; set; } // Human-readable frequency
        public int? DayOfMonth { get; set; }
        public int? DayOfWeek { get; set; }
        public DateTime NextExecutionDate { get; set; }
        public DateTime? EndDate { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
    // DTO for export statement filtering
    public class ExportStatementFilterDto
    {
        public string AccountNumber { get; set; }
        public string FilterPeriod { get; set; } // "1month", "3months", "6months", "1year", "all", "custom"
        public DateTime? StartDate { get; set; } // For custom period
        public DateTime? EndDate { get; set; } // For custom period
    }}