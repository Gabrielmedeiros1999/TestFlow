
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Controllers;
using TestFlow.Api.Models;
using TestFlow.Tests.Helpers;

namespace TestFlow.Tests;

public class TestCaseControllerTests
{
    [Fact]
    public async Task GetTestCases_ShouldReturnAllTestCases()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "TestFlow",
            Description = "Projeto de gerenciamento de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCases = new List<TestCase>
        {
            new TestCase
            {
                Title = "Teste de login",
                Steps = "Informar usuário e senha",
                ExpectedResult = "Login realizado",
                ProjectId = project.Id
            },
            new TestCase
            {
                Title = "Teste de cadastro",
                Steps = "Preencher formulário",
                ExpectedResult = "Cadastro realizado",
                ProjectId = project.Id
            },
            new TestCase
            {
                Title = "Teste de recuperação de senha",
                Steps = "Solicitar recuperação",
                ExpectedResult = "E-mail enviado",
                ProjectId = project.Id
            }
        };

        context.TestCases.AddRange(testCases);
        await context.SaveChangesAsync();

        var controller = new TestCasesController(context);

        var result = await controller.GetTestCases(null);

        var okResult = Assert.IsType<OkObjectResult>(result);

        var returnedTestCases =
            Assert.IsAssignableFrom<IEnumerable<TestCase>>(okResult.Value);

        Assert.Equal(3, returnedTestCases.Count());

        Assert.Contains(
            returnedTestCases,
            tc => tc.Title == "Teste de login"
        );

        Assert.Contains(
            returnedTestCases,
            tc => tc.Title == "Teste de cadastro"
        );

        Assert.Contains(
            returnedTestCases,
            tc => tc.Title == "Teste de recuperação de senha"
        );
    }


    [Fact]
    public async Task GetTestCases_WithProjectId_ShouldReturnOnlyMatchingTestCases()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var firstProject = new Project
        {
            Name = "TestFlow"
        };

        var secondProject = new Project
        {
            Name = "Xenoglossia"
        };

        context.Projects.AddRange(firstProject, secondProject);
        await context.SaveChangesAsync();

        var testCases = new List<TestCase>
        {
            new TestCase
            {
                Title = "Teste de login",
                Steps = "Informar usuário e senha",
                ExpectedResult = "Login realizado",
                ProjectId = firstProject.Id
            },
            new TestCase
            {
                Title = "Teste de cadastro",
                Steps = "Preencher formulário",
                ExpectedResult = "Cadastro realizado",
                ProjectId = firstProject.Id
            },
            new TestCase
            {
                Title = "Teste de tradução",
                Steps = "Informar texto para tradução",
                ExpectedResult = "Texto traduzido",
                ProjectId = secondProject.Id
            }
        };

        context.TestCases.AddRange(testCases);
        await context.SaveChangesAsync();

        var controller = new TestCasesController(context);

        var result = await controller.GetTestCases(firstProject.Id);

        var okResult = Assert.IsType<OkObjectResult>(result);

        var returnedTestCases =
            Assert.IsAssignableFrom<IEnumerable<TestCase>>(okResult.Value);

        var executionList = returnedTestCases.ToList();

        Assert.Equal(2, executionList.Count);

        Assert.All(executionList, testCase =>
        {
            Assert.Equal(firstProject.Id, testCase.ProjectId);
        });

        Assert.DoesNotContain(
            executionList,
            testCase => testCase.Title == "Teste de tradução"
        );
    }

}
