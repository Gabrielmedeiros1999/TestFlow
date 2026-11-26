
using System.ComponentModel.DataAnnotations;

namespace TestFlow.Api.Models;

public class Project
{
    public int Id { get; set; }

    [Required(ErrorMessage = "O nome do projeto é obrigatório.")]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }
}
