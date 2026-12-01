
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


    private static bool IsValidStatus(string status)
    {
        return status == "Pendente"
            || status == "Aprovado"
            || status == "Reprovado";
    }

    public TestCasesController(TestFlowDbContext context)
    {
        _context = context;
    }

  
    [HttpGet]
    public async Task<IActionResult> GetTestCases(int? projectId)
    {
        var query = _context.TestCases.AsQueryable();

        if (projectId.HasValue)
        {
            query = query.Where(tc => tc.ProjectId == projectId.Value);
        }

        var testCases = await query.ToListAsync();

        return Ok(testCases);
    }

    [HttpPost]
    public async Task<IActionResult> CreateTestCase(TestCase testCase)
    {
        var projectExists = await _context.Projects
            .AnyAsync(p => p.Id == testCase.ProjectId);
         
        if (string.IsNullOrWhiteSpace(testCase.Status))
        {
            testCase.Status = "Pendente";
        }

        if (!IsValidStatus(testCase.Status))
        {
            return BadRequest(
                "Status inválido. Use Pendente, Aprovado ou Reprovado."
            );
        }
   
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

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTestCase(int id, TestCase updatedTestCase)
    {
        var testCase = await _context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == id);

        if (testCase == null)
        {
            return NotFound();
        }


        if (!IsValidStatus(updatedTestCase.Status))
        {
            return BadRequest(
                "Status inválido. Use Pendente, Aprovado ou Reprovado."
            );
        }

        var projectExists = await _context.Projects
            .AnyAsync(p => p.Id == updatedTestCase.ProjectId);

        if (!projectExists)
        {
            return BadRequest("O projeto informado não existe.");
        }

        testCase.Title = updatedTestCase.Title;
        testCase.Description = updatedTestCase.Description;
        testCase.Preconditions = updatedTestCase.Preconditions;
        testCase.Steps = updatedTestCase.Steps;
        testCase.ExpectedResult = updatedTestCase.ExpectedResult;
        testCase.ProjectId = updatedTestCase.ProjectId;
        testCase.Status = updatedTestCase.Status;

        await _context.SaveChangesAsync();

        return Ok(testCase);
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTestCase(int id)
    {
        var testCase = await _context.TestCases
            .FirstOrDefaultAsync(tc => tc.Id == id);

        if (testCase == null)
        {
            return NotFound();
        }

        _context.TestCases.Remove(testCase);

        await _context.SaveChangesAsync();

        return NoContent();
    }

}
