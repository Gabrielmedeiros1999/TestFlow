
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Data;
using TestFlow.Api.Models;

namespace TestFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestExecutionsController : ControllerBase
{
    private readonly TestFlowDbContext _context;

    public TestExecutionsController(TestFlowDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetExecutions(int? testCaseId)
    {
        var query = _context.TestExecutions.AsQueryable();

        if (testCaseId.HasValue)
        {
            query = query.Where(
                execution => execution.TestCaseId == testCaseId.Value
            );
        }

        var executions = await query.ToListAsync();

        return Ok(executions);
    }

    [HttpPost]
    public async Task<IActionResult> CreateExecution(
        TestExecution execution)
    {
        var testCaseExists = await _context.TestCases
            .AnyAsync(tc => tc.Id == execution.TestCaseId);

        if (!testCaseExists)
        {
            return BadRequest("O caso de teste informado não existe.");
        }

        execution.ExecutedAt = DateTime.UtcNow;

        _context.TestExecutions.Add(execution);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetExecutions),
            new { testCaseId = execution.TestCaseId },
            execution
        );
    }
}
