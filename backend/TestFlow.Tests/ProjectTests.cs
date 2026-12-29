
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Controllers;
using TestFlow.Api.Models;
using TestFlow.Tests.Helpers;

namespace TestFlow.Tests;

public class ProjectTests
{
    [Fact]
    public async Task GetProjects_ShouldReturnAllProjects()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var projects = new List<Project>
        {
            new Project
            {
                Name = "TestFlow",
                Description = "Sistema de gerenciamento de testes"
            },
            new Project
            {
                Name = "Xenoglossia",
                Description = "Aplicativo de tradução"
            },
            new Project
            {
                Name = "MySquire",
                Description = "Sistema de RPG"
            }
        };

        context.Projects.AddRange(projects);
        await context.SaveChangesAsync();

        var controller = new ProjectsController(context);

        var result = await controller.GetProjects();

        var okResult = Assert.IsType<OkObjectResult>(result);

        var returnedProjects = Assert.IsAssignableFrom<IEnumerable<Project>>(
            okResult.Value
        );

        Assert.Equal(3, returnedProjects.Count());

        Assert.Contains(
            returnedProjects,
            project => project.Name == "TestFlow"
        );

        Assert.Contains(
            returnedProjects,
            project => project.Name == "Xenoglossia"
        );

        Assert.Contains(
            returnedProjects,
            project => project.Name == "MySquire"
        );
    }
}
