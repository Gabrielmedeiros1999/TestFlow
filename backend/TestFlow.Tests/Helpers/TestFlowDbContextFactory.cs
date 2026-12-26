
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Data;

namespace TestFlow.Tests.Helpers;

public class TestFlowDbContextFactory : IDisposable
{
    private readonly SqliteConnection _connection;

    public TestFlowDbContextFactory()
    {
        _connection = new SqliteConnection("Data Source=:memory:");
        _connection.Open();

        var options = new DbContextOptionsBuilder<TestFlowDbContext>()
            .UseSqlite(_connection)
            .Options;

        using var context = new TestFlowDbContext(options);
        context.Database.EnsureCreated();
    }

    public TestFlowDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<TestFlowDbContext>()
            .UseSqlite(_connection)
            .Options;

        return new TestFlowDbContext(options);
    }

    public void Dispose()
    {
        _connection.Dispose();
    }
}
