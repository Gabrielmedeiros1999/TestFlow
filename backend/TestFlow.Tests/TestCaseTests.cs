using TestFlow.Api.Models;

namespace TestFlow.Tests;

public class TestCaseTests
{
    [Fact]
    public void TestCase_DeveArmazenarTituloCorretamente()
    {
        // Arrange
        var testCase = new TestCase
        {
            Title = "Validar login",
        };

        // Assert
        Assert.Equal("Validar login", testCase.Title);
    }

    [Fact]
    public void TestCase_DeveArmazenarDescricaoCorretamente()
    {
        // Arrange
        var testCase = new TestCase
        {
            Description = "Verificar autenticação do usuário."
        };

        // Assert
        Assert.Equal(
            "Verificar autenticação do usuário.",
            testCase.Description
        );
    }

    [Fact]
    public void TestCase_DeveIniciarComStatusPendente()
    {
        // Arrange
        var testCase = new TestCase();

        // Assert
        Assert.Equal("Pendente", testCase.Status);
    }

    [Fact]
    public void TestCase_DeveArmazenarProjectIdCorretamente()
    {
        // Arrange
        var testCase = new TestCase
        {
            ProjectId = 1
        };

        // Assert
        Assert.Equal(1, testCase.ProjectId);
    }
}