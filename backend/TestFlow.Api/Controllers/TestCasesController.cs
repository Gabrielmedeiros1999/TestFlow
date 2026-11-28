
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TestFlow.Api.Data;
using TestFlow.Api.Models;

namespace TestFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TestCasesController : ControllerBase
{
    private readonly TestFlowDbContext _context;

    public TestCasesController(TestFlowDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetTestCases()
    {
        var testCases = await _context.TestCases.ToListAsync();

        return Ok(testCases);
    }

    [HttpPost]
    public async Task<IActionResult> CreateTestCase(TestCase testCase)
    {
        var projectExists = await _context.Projects
            .AnyAsync(p => p.Id == testCase.ProjectId);

        if (!projectExists)
        {
            return BadRequest("O projeto informado não existe.");
        }

        _context.TestCases.Add(testCase);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetTestCaseById),
            new { id = testCase.Id },
            testCase
        );
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetTestCaseById(int id)
    {
        var testCase = await _context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == id);

        if (testCase == null)
        {
            return NotFound();
        }

        return Ok(testCase);
    }
}
