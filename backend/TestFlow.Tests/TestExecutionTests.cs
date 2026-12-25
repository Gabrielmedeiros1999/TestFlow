using TestFlow.Api.Models;

namespace TestFlow.Tests;

public class TestExecutionTests
{
    [Fact]
    public void TestExecution_DeveArmazenarStatusCorretamente()
    {
        // Arrange
        var execution = new TestExecution
        {
            Status = "Aprovado"
        };

        // Assert
        Assert.Equal("Aprovado", execution.Status);
    }

    [Fact]
    public void TestExecution_DeveArmazenarObservacoesCorretamente()
    {
        // Arrange
        var execution = new TestExecution
        {
            Notes = "Login realizado com sucesso."
        };

        // Assert
        Assert.Equal(
            "Login realizado com sucesso.",
            execution.Notes
        );
    }

    [Fact]
    public void TestExecution_DeveArmazenarTestCaseIdCorretamente()
    {
        // Arrange
        var execution = new TestExecution
        {
            TestCaseId = 5
        };

        // Assert
        Assert.Equal(5, execution.TestCaseId);
    }

    [Fact]
    public void TestExecution_DeveArmazenarDataDeExecucaoCorretamente()
    {
        // Arrange
        var date = new DateTime(2026, 12, 25, 10, 0, 0);

        var execution = new TestExecution
        {
            ExecutedAt = date
        };

        // Assert
        Assert.Equal(date, execution.ExecutedAt);
    }
}