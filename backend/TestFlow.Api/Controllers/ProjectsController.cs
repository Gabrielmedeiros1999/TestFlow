
using Microsoft.AspNetCore.Mvc;
using TestFlow.Api.Models;

namespace TestFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private static readonly List<Project> projects = new();

    private static int nextId = 1;

    [HttpGet]
    public IActionResult GetProjects()
    {
        return Ok(projects);
    }

    [HttpGet("{id}")]
    public IActionResult GetProjectById(int id)
    {
        var project = projects.FirstOrDefault(p => p.Id == id);

        if (project == null)
        {
            return NotFound();
        }

        return Ok(project);
    }

    [HttpPost]
    public IActionResult CreateProject(Project project)
    {
        project.Id = nextId++;

        projects.Add(project);

        return CreatedAtAction(
            nameof(GetProjectById),
            new { id = project.Id },
            project
        );
    }
}
