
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


    [Fact]
    public async Task GetProjectById_WithExistingId_ShouldReturnProject()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "TestFlow",
            Description = "Sistema de gerenciamento de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var controller = new ProjectsController(context);

        var result = await controller.GetProjectById(project.Id);

        var okResult = Assert.IsType<OkObjectResult>(result);

        var returnedProject = Assert.IsType<Project>(okResult.Value);

        Assert.Equal(project.Id, returnedProject.Id);
        Assert.Equal("TestFlow", returnedProject.Name);
        Assert.Equal(
            "Sistema de gerenciamento de testes",
            returnedProject.Description
        );
    }


    [Fact]
    public async Task GetProjectById_WithNonExistingId_ShouldReturnNotFound()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new ProjectsController(context);

        var result = await controller.GetProjectById(999);

        Assert.IsType<NotFoundResult>(result);

        Assert.Empty(await context.Projects.ToListAsync());
    }


    [Fact]
    public async Task CreateProject_ShouldSaveProjectAndReturnCreatedAtAction()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new ProjectsController(context);

        var project = new Project
        {
            Name = "TestFlow",
            Description = "Sistema de gerenciamento de testes"
        };

        var result = await controller.CreateProject(project);

        var createdResult = Assert.IsType<CreatedAtActionResult>(result);

        Assert.Equal(nameof(ProjectsController.GetProjectById), createdResult.ActionName);

        var savedProject = await context.Projects
            .FirstOrDefaultAsync(p => p.Name == "TestFlow");

        Assert.NotNull(savedProject);
        Assert.True(savedProject.Id > 0);
        Assert.Equal("Sistema de gerenciamento de testes", savedProject.Description);
    }


    [Fact]
    public async Task UpdateProject_WithExistingId_ShouldUpdateProject()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto antigo",
            Description = "Descrição antiga"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var controller = new ProjectsController(context);

        var updatedProject = new Project
        {
            Id = project.Id,
            Name = "Projeto atualizado",
            Description = "Nova descrição do projeto"
        };

        var result = await controller.UpdateProject(
            project.Id,
            updatedProject
        );

        Assert.IsType<NoContentResult>(result);

        var savedProject = await context.Projects
            .FirstAsync(p => p.Id == project.Id);

        Assert.Equal("Projeto atualizado", savedProject.Name);
        Assert.Equal(
            "Nova descrição do projeto",
            savedProject.Description
        );
    }


    [Fact]
    public async Task UpdateProject_WithDifferentIds_ShouldReturnBadRequest()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto original",
            Description = "Descrição original"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var controller = new ProjectsController(context);

        var updatedProject = new Project
        {
            Id = 999,
            Name = "Projeto atualizado",
            Description = "Nova descrição"
        };

        var result = await controller.UpdateProject(
            project.Id,
            updatedProject
        );

        var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);

        Assert.Equal(400, badRequestResult.StatusCode);

        Assert.Equal(
            "O ID informado não corresponde ao projeto.",
            badRequestResult.Value
        );

        var savedProject = await context.Projects
            .FirstAsync(p => p.Id == project.Id);

        Assert.Equal("Projeto original", savedProject.Name);
        Assert.Equal("Descrição original", savedProject.Description);
    }


    [Fact]
    public async Task UpdateProject_WithNonExistingId_ShouldReturnNotFound()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new ProjectsController(context);

        var updatedProject = new Project
        {
            Id = 999,
            Name = "Projeto inexistente",
            Description = "Tentativa de atualização"
        };

        var result = await controller.UpdateProject(
            999,
            updatedProject
        );

        var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);

        Assert.Equal(404, notFoundResult.StatusCode);

        Assert.Equal(
            "Projeto não encontrado.",
            notFoundResult.Value
        );

        Assert.Empty(await context.Projects.ToListAsync());
    }


    [Fact]
    public async Task DeleteProject_WithoutTestCases_ShouldDeleteProject()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto para exclusão",
            Description = "Projeto sem casos de teste"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var controller = new ProjectsController(context);

        var result = await controller.DeleteProject(project.Id);

        Assert.IsType<NoContentResult>(result);

        var deletedProject = await context.Projects
            .FirstOrDefaultAsync(p => p.Id == project.Id);

        Assert.Null(deletedProject);
    }


    [Fact]
    public async Task DeleteProject_WithTestCases_ShouldReturnBadRequest()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto protegido",
            Description = "Projeto com casos de teste"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Teste de login",
            Description = "Verificar autenticação",
            Steps = "Informar usuário e senha",
            ExpectedResult = "Login realizado com sucesso",
            ProjectId = project.Id
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var controller = new ProjectsController(context);

        var result = await controller.DeleteProject(project.Id);

        var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);

        Assert.Equal(400, badRequestResult.StatusCode);

        Assert.Equal(
            "Não é possível excluir um projeto que possui casos de teste.",
            badRequestResult.Value
        );

        var savedProject = await context.Projects
            .FirstOrDefaultAsync(p => p.Id == project.Id);

        var savedTestCase = await context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == testCase.Id);

        Assert.NotNull(savedProject);
        Assert.NotNull(savedTestCase);
    }


    [Fact]
    public async Task DeleteProject_WithNonExistingId_ShouldReturnNotFound()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new ProjectsController(context);

        var result = await controller.DeleteProject(999);

        var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);

        Assert.Equal(404, notFoundResult.StatusCode);

        Assert.Equal(
            "Projeto não encontrado.",
            notFoundResult.Value
        );

        Assert.Empty(await context.Projects.ToListAsync());
    }


}
