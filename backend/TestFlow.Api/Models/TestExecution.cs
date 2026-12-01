
using System.ComponentModel.DataAnnotations;

namespace TestFlow.Api.Models;

public class TestExecution
{
    public int Id { get; set; }

    [Required]
    [StringLength(20)]
    public string Status { get; set; } = "Pendente";

    [StringLength(1000)]
    public string? Notes { get; set; }

    public DateTime ExecutedAt { get; set; } = DateTime.UtcNow;

    public int TestCaseId { get; set; }

    public TestCase? TestCase { get; set; }
}
