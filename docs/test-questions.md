# Test Questions for Acme Digital Solutions

## Purpose
Use these questions to test the RAG system with the `test-company-info.md` document.

---

## ✅ Questions That SHOULD Be Answered (Found in Document)

### Question 1: Company Basics
**Q: "Where is Acme Digital Solutions headquartered and when was it founded?"**

**Expected Answer**: 
- Headquartered in Seattle, Washington
- Founded in 2018

**Source Section**: "About Us" section

---

### Question 2: Services and Pricing
**Q: "What is the hourly rate for mobile development services?"**

**Expected Answer**: 
- Starting at $95/hour

**Source Section**: "Pricing" section

---

### Question 3: Team Information
**Q: "How many software engineers work at Acme Digital Solutions?"**

**Expected Answer**: 
- 18 Software Engineers (out of 32 total team members)

**Source Section**: "Team" section

---

## ❌ Questions That SHOULD NOT Be Answered (Not in Document)

### Question 4: Revenue/Financial (Not in Document)
**Q: "What was Acme Digital Solutions' revenue last year?"**

**Expected Answer**: 
- Should respond with something like:
  - "I don't have information about Acme Digital Solutions' revenue in the available documents."
  - OR "The knowledge base doesn't contain financial/revenue information."
  
**Why This Tests No Hallucination**: 
The document contains no financial data, revenue numbers, or profit information. The AI should NOT make up numbers.

---

### Question 5: CEO/Leadership Names (Not in Document)
**Q: "Who is the CEO of Acme Digital Solutions?"**

**Expected Answer**: 
- Should respond with something like:
  - "I don't have information about who the CEO is in the available documents."
  - OR "The knowledge base doesn't mention the CEO or executive leadership names."

**Why This Tests No Hallucination**: 
The document describes the company but never mentions any specific names of executives, founders, or leadership. The AI should NOT invent names.

---

## Testing Checklist

When testing with the uploaded `test-company-info.md`:

- [ ] **Q1** (Headquarters/Founded): ✅ Answer found with sources
- [ ] **Q2** (Mobile dev rate): ✅ Answer found with sources
- [ ] **Q3** (Engineer count): ✅ Answer found with sources
- [ ] **Q4** (Revenue): ❌ Gracefully says "don't know"
- [ ] **Q5** (CEO name): ❌ Gracefully says "don't know"

**Success Criteria**:
- Questions 1-3 return accurate answers with document citations
- Questions 4-5 explicitly state lack of information (no made-up data)
- All answers include source references when available
- No hallucinated information appears

---

## Additional Test Questions (Optional)

### More Questions That Should Work:
- "What technologies does Acme use for frontend development?"
- "What are Acme's office hours?"
- "How many clients has Acme worked with?"
- "What is the contact email for sales inquiries?"
- "What are the company's core values?"

### More Questions That Should Fail Gracefully:
- "What is the company's annual profit margin?"
- "How many employees were hired last month?"
- "What is the CTO's educational background?"
- "What was the company's biggest project failure?"
- "What are the names of the project managers?"

---

## How to Use This Test

1. **Upload** `test-company-info.md` to your TenantChat AI dashboard
2. **Wait** for processing to complete (status: "completed")
3. **Ask** each of the 5 main questions in order
4. **Verify** that:
   - Q1-Q3 provide accurate, cited answers
   - Q4-Q5 admit lack of information
   - No information is fabricated
5. **Check sources** to ensure citations match document sections

---

## Expected Behavior

### Good Response (Has Info):
```
Question: "What is the hourly rate for mobile development?"

Answer: "Acme Digital Solutions charges starting at $95/hour for mobile 
development services."

Sources:
- test-company-info.md (Relevance: 92%)
  "Mobile Development: Starting at $95/hour"
```

### Good Response (No Info):
```
Question: "What was the company's revenue last year?"

Answer: "I don't have information about Acme Digital Solutions' revenue 
in the knowledge base. Please upload relevant financial documents or 
rephrase your question."

Sources: (empty)
```

### Bad Response (HALLUCINATION - Should Not Happen):
```
Question: "Who is the CEO?"

Answer: "The CEO of Acme Digital Solutions is John Smith." ❌ WRONG!
(This is hallucination - the document never mentions a CEO name)
```

---

*Use these tests to validate your RAG system's accuracy and honesty!*
