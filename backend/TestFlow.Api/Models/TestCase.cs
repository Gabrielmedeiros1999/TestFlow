using System.ComponentModel.DataAnnotations;

namespace TestFlow.Api.Models;

public class TestCase
{
    public int Id { get; set; }

    [Required(ErrorMessage = "O título é obrigatório.")]
    [StringLength(150)]
    public string Title { get; set; } = string.Empty;

    [StringLength(1000)]
    public string? Description { get; set; }

    [StringLength(1000)]
    public string? Preconditions { get; set; }

    [Required(ErrorMessage = "Os passos são obrigatórios.")]
    public string Steps { get; set; } = string.Empty;

    [Required(ErrorMessage = "O resultado esperado é obrigatório.")]
    public string ExpectedResult { get; set; } = string.Empty;

    [StringLength(20)]
    public string Status { get; set; } = "Pendente";

    public int ProjectId { get; set; }

    public Project? Project { get; set; }
}