using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Data;

namespace TestFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly TestFlowDbContext _context;

    public DashboardController(TestFlowDbContext context)
    {
        _context = context;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var totalProjects = await _context.Projects.CountAsync();

        var totalTestCases = await _context.TestCases.CountAsync();

        var pendingTests = await _context.TestCases
            .CountAsync(tc => tc.Status == "Pendente");

        var approvedTests = await _context.TestCases
            .CountAsync(tc => tc.Status == "Aprovado");

        var failedTests = await _context.TestCases
            .CountAsync(tc => tc.Status == "Reprovado");

        var totalExecutions = await _context.TestExecutions.CountAsync();

        var approvedExecutions = await _context.TestExecutions
            .CountAsync(e => e.Status == "Aprovado");

        var failedExecutions = await _context.TestExecutions
            .CountAsync(e => e.Status == "Reprovado");

        var pendingExecutions = await _context.TestExecutions
            .CountAsync(e => e.Status == "Pendente");

        var executionApprovalRate = totalExecutions > 0
            ? Math.Round(
                (double)approvedExecutions / totalExecutions * 100,
                2
            )
            : 0;

        var approvalRate = totalTestCases > 0
            ? Math.Round((double)approvedTests / totalTestCases * 100, 2)
            : 0;

        return Ok(new
        {
            totalProjects,
            totalTestCases,
            pendingTests,
            approvedTests,
            failedTests,
            totalExecutions,
            approvalRate,
            approvedExecutions,
            failedExecutions,
            pendingExecutions,
            executionApprovalRate
        });
    }
}