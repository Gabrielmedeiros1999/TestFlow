
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Data;
using TestFlow.Api.Models;

namespace TestFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly TestFlowDbContext _context;

    public ProjectsController(TestFlowDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetProjects()
    {
        var projects = await _context.Projects.ToListAsync();

        return Ok(projects);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProjectById(int id)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id);

        if (project == null)
        {
            return NotFound();
        }

        return Ok(project);
    }

    [HttpPost]
    public async Task<IActionResult> CreateProject(Project project)
    {
        _context.Projects.Add(project);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetProjectById),
            new { id = project.Id },
            project
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProject(int id, Project project)
    {
        if (id != project.Id)
        {
            return BadRequest("O ID informado não corresponde ao projeto.");
        }

        var existingProject = await _context.Projects.FindAsync(id);

        if (existingProject == null)
        {
            return NotFound("Projeto não encontrado.");
        }

        existingProject.Name = project.Name;
        existingProject.Description = project.Description;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProject(int id)
    {
        var project = await _context.Projects.FindAsync(id);

        if (project == null)
        {
            return NotFound("Projeto não encontrado.");
        }

        var hasTestCases = await _context.TestCases
            .AnyAsync(testCase => testCase.ProjectId == id);

        if (hasTestCases)
        {
            return BadRequest(
                "Não é possível excluir um projeto que possui casos de teste."
            );
        }

        _context.Projects.Remove(project);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}
