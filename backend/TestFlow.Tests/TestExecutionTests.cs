
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Controllers;
using TestFlow.Api.Models;
using TestFlow.Tests.Helpers;

namespace TestFlow.Tests;

public class TestExecutionTests
{
    [Fact]
    public async Task CreateExecution_ShouldSaveExecutionAndUpdateTestCaseStatus()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes",
            Description = "Projeto utilizado nos testes automatizados."
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Description = "Testar autenticação do usuário",
            Steps = "Informar usuário e senha válidos.",
            ExpectedResult = "O usuário deve acessar o sistema.",
            Status = "Pendente",
            ProjectId = project.Id
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var execution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Login realizado com sucesso."
        };

        // Act
        var result = await controller.CreateExecution(execution);

        // Assert
        var createdResult = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(201, createdResult.StatusCode);

        var savedExecution = await context.TestExecutions
            .FirstOrDefaultAsync(e => e.TestCaseId == testCase.Id);

        Assert.NotNull(savedExecution);
        Assert.Equal("Aprovado", savedExecution.Status);
        Assert.Equal("Login realizado com sucesso.", savedExecution.Notes);
        Assert.NotEqual(default, savedExecution.ExecutedAt);

        var updatedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Aprovado", updatedTestCase.Status);
    }

    [Fact]
    public async Task CreateExecution_WithInvalidStatus_ShouldReturnBadRequest()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Steps = "Informar credenciais.",
            ExpectedResult = "Acesso permitido.",
            ProjectId = project.Id,
            Status = "Pendente"
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var execution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Em andamento",
            Notes = "Tentativa com status inválido."
        };

        // Act
        var result = await controller.CreateExecution(execution);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);

        var executionCount = await context.TestExecutions.CountAsync();

        Assert.Equal(0, executionCount);

        var unchangedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Pendente", unchangedTestCase.Status);
    }

    
    [Fact]
    public async Task CreateExecution_WithNonExistingTestCase_ShouldReturnBadRequest()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new TestExecutionsController(context);

        var execution = new TestExecution
        {
            TestCaseId = 999,
            Status = "Aprovado",
            Notes = "Execução vinculada a um caso inexistente."
        };

        // Act
        var result = await controller.CreateExecution(execution);

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);

        var executionCount = await context.TestExecutions.CountAsync();

        Assert.Equal(0, executionCount);
    }

   
    [Fact]
    public async Task UpdateExecution_ShouldUpdateExecutionAndTestCaseStatus()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Steps = "Informar credenciais.",
            ExpectedResult = "Acesso permitido.",
            ProjectId = project.Id,
            Status = "Pendente"
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var execution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Pendente",
            Notes = "Execução inicial.",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.Add(execution);
        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var updatedExecution = new TestExecution
        {
            Status = "Aprovado",
            Notes = "Execução concluída com sucesso."
        };

        // Act
        var result = await controller.UpdateExecution(
            execution.Id,
            updatedExecution
        );

        // Assert
        Assert.IsType<OkObjectResult>(result);

        var savedExecution = await context.TestExecutions
            .FirstAsync(e => e.Id == execution.Id);

        Assert.Equal("Aprovado", savedExecution.Status);
        Assert.Equal(
            "Execução concluída com sucesso.",
            savedExecution.Notes
        );

        var updatedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Aprovado", updatedTestCase.Status);
    }

    
    [Fact]
    public async Task UpdateExecution_WithInvalidStatus_ShouldReturnBadRequest()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Steps = "Informar credenciais.",
            ExpectedResult = "Acesso permitido.",
            ProjectId = project.Id,
            Status = "Pendente"
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var execution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Pendente",
            Notes = "Observação original.",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.Add(execution);
        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var updatedExecution = new TestExecution
        {
            Status = "Em andamento",
            Notes = "Tentativa de atualização inválida."
        };

        // Act
        var result = await controller.UpdateExecution(
            execution.Id,
            updatedExecution
        );

        // Assert
        Assert.IsType<BadRequestObjectResult>(result);

        var savedExecution = await context.TestExecutions
            .FirstAsync(e => e.Id == execution.Id);

        Assert.Equal("Pendente", savedExecution.Status);
        Assert.Equal("Observação original.", savedExecution.Notes);

        var savedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Pendente", savedTestCase.Status);
    }

   
    [Fact]
    public async Task UpdateExecution_WithNonExistingId_ShouldReturnNotFound()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new TestExecutionsController(context);

        var updatedExecution = new TestExecution
        {
            Status = "Aprovado",
            Notes = "Tentativa de atualizar execução inexistente."
        };

        // Act
        var result = await controller.UpdateExecution(
            999,
            updatedExecution
        );

        // Assert
        var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);
        Assert.Equal(404, notFoundResult.StatusCode);

        var executionCount = await context.TestExecutions.CountAsync();

        Assert.Equal(0, executionCount);
    }

    [Fact]
    public async Task DeleteExecution_WhenLastExecution_ShouldResetTestCaseStatusToPending()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Steps = "Informar credenciais.",
            ExpectedResult = "Acesso permitido.",
            ProjectId = project.Id,
            Status = "Aprovado"
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var execution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Login realizado com sucesso.",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.Add(execution);
        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        // Act
        var result = await controller.DeleteExecution(execution.Id);

        // Assert
        Assert.IsType<NoContentResult>(result);

        var executionCount = await context.TestExecutions.CountAsync();

        Assert.Equal(0, executionCount);

        var updatedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Pendente", updatedTestCase.Status);
    }


    [Fact]
    public async Task DeleteExecution_ShouldRestorePreviousExecutionStatus()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Steps = "Informar credenciais.",
            ExpectedResult = "Acesso permitido.",
            ProjectId = project.Id,
            Status = "Reprovado"
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var firstExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Primeira execução aprovada.",
            ExecutedAt = DateTime.UtcNow.AddMinutes(-10)
        };

        var secondExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Reprovado",
            Notes = "Segunda execução reprovada.",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.AddRange(
            firstExecution,
            secondExecution
        );

        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        // Act
        var result = await controller.DeleteExecution(secondExecution.Id);

        // Assert
        Assert.IsType<NoContentResult>(result);

        var remainingExecutions = await context.TestExecutions
            .Where(e => e.TestCaseId == testCase.Id)
            .ToListAsync();

        Assert.Single(remainingExecutions);
        Assert.Equal(firstExecution.Id, remainingExecutions[0].Id);

        var updatedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Aprovado", updatedTestCase.Status);
    }

    
    [Fact]
    public async Task DeleteExecution_WithNonExistingId_ShouldReturnNotFound()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new TestExecutionsController(context);

        // Act
        var result = await controller.DeleteExecution(999);

        // Assert
        var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);

        Assert.Equal(404, notFoundResult.StatusCode);

        var executionCount = await context.TestExecutions.CountAsync();

        Assert.Equal(0, executionCount);
    }


    [Fact]
    public async Task GetExecutions_ShouldReturnAllExecutionsOrderedByDate()
    {
        // Arrange
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de testes"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Validar login",
            Steps = "Informar credenciais.",
            ExpectedResult = "Acesso permitido.",
            ProjectId = project.Id,
            Status = "Aprovado"
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var olderExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Pendente",
            Notes = "Execução antiga.",
            ExecutedAt = DateTime.UtcNow.AddHours(-2)
        };

        var newerExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Execução recente.",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.AddRange(
            olderExecution,
            newerExecution
        );

        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        // Act
        var result = await controller.GetExecutions(null);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);

        var executions = Assert.IsAssignableFrom<
            IEnumerable<object>
        >(okResult.Value);

        var executionList = executions.ToList();

        Assert.Equal(2, executionList.Count);

        // A primeira execução retornada deve ser a mais recente.
        var firstExecution = executionList[0];

        var executedAtProperty = firstExecution.GetType()
            .GetProperty("ExecutedAt");

        Assert.NotNull(executedAtProperty);

        var firstExecutedAt = (DateTime)executedAtProperty.GetValue(
            firstExecution
        )!;

        Assert.Equal(newerExecution.ExecutedAt, firstExecutedAt);
    }


    [Fact]
    public async Task GetExecutions_WithTestCaseId_ShouldReturnOnlyMatchingExecutions()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de teste"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var firstTestCase = new TestCase
        {
            Title = "Caso de teste 1",
            Steps = "Executar teste 1",
            ExpectedResult = "Resultado 1",
            ProjectId = project.Id
        };

        var secondTestCase = new TestCase
        {
            Title = "Caso de teste 2",
            Steps = "Executar teste 2",
            ExpectedResult = "Resultado 2",
            ProjectId = project.Id
        };

        context.TestCases.AddRange(firstTestCase, secondTestCase);
        await context.SaveChangesAsync();

        context.TestExecutions.AddRange(
            new TestExecution
            {
                TestCaseId = firstTestCase.Id,
                Status = "Aprovado",
                Notes = "Primeira execução",
                ExecutedAt = DateTime.UtcNow.AddMinutes(-10)
            },
            new TestExecution
            {
                TestCaseId = firstTestCase.Id,
                Status = "Reprovado",
                Notes = "Segunda execução",
                ExecutedAt = DateTime.UtcNow
            },
            new TestExecution
            {
                TestCaseId = secondTestCase.Id,
                Status = "Aprovado",
                Notes = "Execução de outro caso",
                ExecutedAt = DateTime.UtcNow
            }
        );

        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var result = await controller.GetExecutions(firstTestCase.Id);

        var okResult = Assert.IsType<OkObjectResult>(result);

        var executions = Assert.IsAssignableFrom<IEnumerable<object>>(
            okResult.Value
        );

        var executionList = executions.ToList();

        Assert.Equal(2, executionList.Count);

        Assert.All(executionList, execution =>
        {
            var testCaseId = (int)execution
                .GetType()
                .GetProperty("TestCaseId")!
                .GetValue(execution)!;

            Assert.Equal(firstTestCase.Id, testCaseId);
        });
    }

   
    [Fact]
    public async Task GetExecutionById_WithExistingId_ShouldReturnExecution()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de teste"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Teste de login",
            Steps = "Informar usuário e senha",
            ExpectedResult = "Login realizado",
            ProjectId = project.Id
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var execution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Execução realizada com sucesso",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.Add(execution);
        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var result = await controller.GetExecutionById(execution.Id);

        var okResult = Assert.IsType<OkObjectResult>(result);

        Assert.NotNull(okResult.Value);

        var returnedId = (int)okResult.Value
            .GetType()
            .GetProperty("Id")!
            .GetValue(okResult.Value)!;

        var returnedStatus = (string)okResult.Value
            .GetType()
            .GetProperty("Status")!
            .GetValue(okResult.Value)!;

        var returnedTitle = (string)okResult.Value
            .GetType()
            .GetProperty("TestCaseTitle")!
            .GetValue(okResult.Value)!;

        Assert.Equal(execution.Id, returnedId);
        Assert.Equal("Aprovado", returnedStatus);
        Assert.Equal("Teste de login", returnedTitle);
    }


    [Fact]
    public async Task GetExecutionById_WithNonExistingId_ShouldReturnNotFound()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var controller = new TestExecutionsController(context);

        var result = await controller.GetExecutionById(999);

        var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);

        Assert.Equal(404, notFoundResult.StatusCode);
        Assert.Equal(
            "Execução não encontrada.",
            notFoundResult.Value
        );
    }


    [Fact]
    public async Task UpdateExecution_WhenOlderExecutionIsUpdated_ShouldPreserveLatestStatus()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de teste"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Teste de autenticação",
            Steps = "Realizar login",
            ExpectedResult = "Login realizado",
            ProjectId = project.Id
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var olderExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Primeira execução",
            ExecutedAt = DateTime.UtcNow.AddHours(-1)
        };

        var latestExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Reprovado",
            Notes = "Segunda execução",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.AddRange(
            olderExecution,
            latestExecution
        );

        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var updatedExecution = new TestExecution
        {
            Status = "Pendente",
            Notes = "Execução antiga atualizada"
        };

        var result = await controller.UpdateExecution(
            olderExecution.Id,
            updatedExecution
        );

        Assert.IsType<OkObjectResult>(result);

        var savedOlderExecution = await context.TestExecutions
            .FirstAsync(e => e.Id == olderExecution.Id);

        var savedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Pendente", savedOlderExecution.Status);
        Assert.Equal("Execução antiga atualizada", savedOlderExecution.Notes);

        Assert.Equal("Reprovado", savedTestCase.Status);
    }


    [Fact]
    public async Task DeleteExecution_WhenOlderExecutionIsDeleted_ShouldPreserveLatestStatus()
    {
        using var factory = new TestFlowDbContextFactory();
        using var context = factory.CreateContext();

        var project = new Project
        {
            Name = "Projeto de teste"
        };

        context.Projects.Add(project);
        await context.SaveChangesAsync();

        var testCase = new TestCase
        {
            Title = "Teste de autenticação",
            Steps = "Realizar login",
            ExpectedResult = "Login realizado",
            ProjectId = project.Id
        };

        context.TestCases.Add(testCase);
        await context.SaveChangesAsync();

        var olderExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Aprovado",
            Notes = "Primeira execução",
            ExecutedAt = DateTime.UtcNow.AddHours(-1)
        };

        var latestExecution = new TestExecution
        {
            TestCaseId = testCase.Id,
            Status = "Reprovado",
            Notes = "Segunda execução",
            ExecutedAt = DateTime.UtcNow
        };

        context.TestExecutions.AddRange(
            olderExecution,
            latestExecution
        );

        await context.SaveChangesAsync();

        var controller = new TestExecutionsController(context);

        var result = await controller.DeleteExecution(olderExecution.Id);

        Assert.IsType<NoContentResult>(result);

        var remainingExecutions = await context.TestExecutions.ToListAsync();

        Assert.Single(remainingExecutions);
        Assert.Equal(latestExecution.Id, remainingExecutions[0].Id);

        var savedTestCase = await context.TestCases
            .FirstAsync(tc => tc.Id == testCase.Id);

        Assert.Equal("Reprovado", savedTestCase.Status);
    }

}
