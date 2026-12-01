
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Models;

namespace TestFlow.Api.Data;

public class TestFlowDbContext : DbContext
{
    public TestFlowDbContext(
        DbContextOptions<TestFlowDbContext> options)
        : base(options)
    {
    }

    public DbSet<Project> Projects => Set<Project>();

    public DbSet<TestCase> TestCases => Set<TestCase>();
    
    public DbSet<TestExecution> TestExecutions => Set<TestExecution>();
}
