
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
        var query = _context.TestExecutions
            .Include(execution => execution.TestCase)
            .AsQueryable();

        if (testCaseId.HasValue)
        {
            query = query.Where(
                execution => execution.TestCaseId == testCaseId.Value
            );
        }

        var executions = await query
            .OrderByDescending(execution => execution.ExecutedAt)
            .Select(execution => new
            {
                execution.Id,
                execution.Status,
                execution.Notes,
                execution.ExecutedAt,
                execution.TestCaseId,
                TestCaseTitle = execution.TestCase!.Title
            })
            .ToListAsync();

        return Ok(executions);
    }
    
    [HttpGet("{id}")]
public async Task<IActionResult> GetExecutionById(int id)
{
    var execution = await _context.TestExecutions
        .Where(execution => execution.Id == id)
        .Select(execution => new
        {
            execution.Id,
            execution.Status,
            execution.Notes,
            execution.ExecutedAt,
            execution.TestCaseId,
            TestCaseTitle = execution.TestCase!.Title
        })
        .FirstOrDefaultAsync();

    if (execution == null)
    {
        return NotFound("Execução não encontrada.");
    }

    return Ok(execution);
}

    [HttpPost]
    public async Task<IActionResult> CreateExecution(TestExecution execution)
    {
        var testCase = await _context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == execution.TestCaseId);

        if (testCase == null)
        {
            return BadRequest("O caso de teste informado não existe.");
        }

        if (execution.Status != "Pendente"
            && execution.Status != "Aprovado"
            && execution.Status != "Reprovado")
        {
            return BadRequest(
                "Status inválido. Use Pendente, Aprovado ou Reprovado."
            );
        }

        execution.ExecutedAt = DateTime.UtcNow;

        testCase.Status = execution.Status;

        _context.TestExecutions.Add(execution);

        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetExecutions),
            new { testCaseId = execution.TestCaseId },
            execution
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateExecution(
        int id,
        TestExecution updatedExecution)
    {
        var execution = await _context.TestExecutions
            .FirstOrDefaultAsync(e => e.Id == id);

        if (execution == null)
        {
            return NotFound("Execução não encontrada.");
        }

        if (updatedExecution.Status != "Pendente"
            && updatedExecution.Status != "Aprovado"
            && updatedExecution.Status != "Reprovado")
        {
            return BadRequest(
                "Status inválido. Use Pendente, Aprovado ou Reprovado."
            );
        }

        execution.Status = updatedExecution.Status;
        execution.Notes = updatedExecution.Notes;

        var latestExecution = await _context.TestExecutions
            .Where(e => e.TestCaseId == execution.TestCaseId)
            .OrderByDescending(e => e.ExecutedAt)
            .ThenByDescending(e => e.Id)
            .FirstOrDefaultAsync();

        var testCase = await _context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == execution.TestCaseId);

        if (testCase != null)
        {
            testCase.Status = latestExecution?.Status ?? "Pendente";
        }

        await _context.SaveChangesAsync();

        return Ok(execution);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteExecution(int id)
    {
        var execution = await _context.TestExecutions
            .FirstOrDefaultAsync(e => e.Id == id);

        if (execution == null)
        {
            return NotFound("Execução não encontrada.");
        }

        var testCaseId = execution.TestCaseId;

        var latestExecution = await _context.TestExecutions
            .Where(e => e.TestCaseId == testCaseId && e.Id != id)
            .OrderByDescending(e => e.ExecutedAt)
            .ThenByDescending(e => e.Id)
            .FirstOrDefaultAsync();

        var testCase = await _context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == testCaseId);

        if (testCase != null)
        {
            testCase.Status = latestExecution?.Status ?? "Pendente";
        }

        _context.TestExecutions.Remove(execution);

        await _context.SaveChangesAsync();

        return NoContent();
    }
}
