(() => {
  const CONTRACT_RULES = [
    {
      level: "high",
      title: "Passport retention or surrender clause",
      pattern: /\b(?:hold|retain|keep|confiscat\w*|seize|surrender)\b.{0,50}\bpassport\b|\bpassport\b.{0,50}\b(?:hold|retain|keep|confiscat\w*|seize|surrender)\b/i,
      detail: "A clause requiring the worker to surrender a passport or allowing someone else to retain it needs urgent review. Keep control of your travel documents and verify the contract with DMW."
    },
    {
      level: "high",
      title: "Worker may be charged placement or recruitment fees",
      pattern: /\b(?:worker|employee|candidate|applicant|you)\b.{0,80}\b(?:pay|bear|responsible for|reimburse)\b.{0,60}\b(?:placement|recruitment|agency|processing|service)\s+fees?\b|\b(?:placement|recruitment|agency|processing|service)\s+fees?\b.{0,60}\b(?:worker|employee|candidate|applicant|you)\b.{0,60}\b(?:pay|bear|responsible|charged)\b/i,
      detail: "A worker-paid placement or recruitment fee may be prohibited or restricted. Do not pay based only on this document; check the current rule and recruiter with DMW."
    },
    {
      level: "high",
      title: "No weekly rest day or fewer than one day off per week",
      pattern: /\b(?:no|zero|0)\s+(?:weekly\s+)?(?:rest day|day off)\b|\bless than one\s+(?:weekly\s+)?(?:rest day|day off)\b|\bone\s+(?:weekly\s+)?(?:rest day|day off)\s+(?:every\s+two weeks|every fortnight|per fortnight|in two weeks)\b|\b(?:rest day|day off)\s+(?:once every two weeks|once per fortnight)\b/i,
      detail: "The text appears to provide less than one rest day in a week. Confirm the applicable DMW-approved contract standard and local labor rules before signing."
    },
    {
      level: "medium",
      title: "Salary deductions or withholding clause",
      pattern: /\b(?:deduct(?:ed|ion|ions)?|withhold(?:ing|s)?)\b.{0,70}\b(?:salary|wage|pay|worker|employee)\b|\b(?:salary|wage|pay)\b.{0,70}\b(?:deduct(?:ed|ion|ions)?|withhold(?:ing|s)?)\b/i,
      detail: "The contract mentions deductions or withholding from pay. Ask for each deduction, amount, purpose, and legal basis in writing, then verify it with DMW."
    },
    {
      level: "medium",
      title: "Worker may have to pay food, housing, or travel costs",
      pattern: /\b(?:worker|employee|you)\b.{0,80}\b(?:pay|bear|responsible for|charged|reimburse|deduct)\b.{0,60}\b(?:food|meals|accommodation|housing|airfare|flight|travel costs?)\b|\b(?:food|meals|accommodation|housing|airfare|flight|travel costs?)\b.{0,60}\b(?:paid by|charged to|deducted from|worker pays|employee pays)\b/i,
      detail: "The worker may be charged for food, accommodation, or travel. Verify which costs the employer must cover for this job and destination under the approved contract and current DMW rules."
    }
  ];

  const MASKED_VALUE = "[personal information masked]";

  function maskSensitiveInfo(value) {
    return String(value ?? "")
      .replace(
        /\b(?:full name|first name|middle name|last name|applicant name|name|date of birth|birth date|dob|age|passport(?:\s*(?:no\.?|number))?|national id(?:\s*(?:no\.?|number))?|social security number|ssn|id number|residential address|home address|address|telephone|phone|mobile)\s*[:#-]\s*[^\r\n]+/gi,
        (field) => `${field.slice(0, field.search(/[:#-]/))}: ${MASKED_VALUE}`
      )
      .replace(/\b[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})\b/gi, "[email masked] $1")
      .replace(/(?<![\w$₱€£])(?:\+?\d[\s().-]?){9,14}\d(?![\w])/g, "[phone masked]");
  }

  function getClauses(text) {
    return text.split(/[\n.!?]+/).map((clause) => clause.trim()).filter(Boolean);
  }

  function isExplicitlyProtective(clause) {
    return /\b(?:shall not|will not|must not|does not|do not|don't|never|not required to|is prohibited|are prohibited|paid by (?:the )?employer|covered by (?:the )?employer)\b|\bno\s+(?:(?:placement|recruitment|agency|processing|service)\s+)?fees?\b|\bno\s+(?:salary\s+)?deductions?\b|\b(?:employer|company)\b.{0,40}\b(?:pay|cover|provide)\b.{0,40}\b(?:food|meals|accommodation|housing|airfare|flight|travel costs?)\b/i.test(clause);
  }

  function getMonthlySalary(text) {
    const salaryClause = getClauses(text).find((clause) =>
      /\b(?:salary|wage|basic pay|remuneration|compensation)\b/i.test(clause) &&
      /\b(?:monthly|per month|a month|\/month)\b/i.test(clause)
    );
    if (!salaryClause) return null;
    const salaryTerm = /\b(?:salary|wage|basic pay|remuneration|compensation)\b/i.exec(salaryClause);
    const amounts = [...salaryClause.matchAll(/\b\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?\b|\b\d+(?:\.\d{1,2})?\b/g)];
    const amount = amounts.sort((first, second) =>
      Math.abs(first.index - (salaryTerm?.index ?? 0)) - Math.abs(second.index - (salaryTerm?.index ?? 0))
    )[0];
    return amount ? Number(amount[0].replaceAll(",", "")) : null;
  }

  function analyze(text, options = {}) {
    const maskedText = maskSensitiveInfo(String(text ?? "").slice(0, 50000));
    const clauses = getClauses(maskedText);
    const findings = OFWScamCheck.analyze(maskedText).signals.filter(({ title }) =>
      title !== "Recruiter license number not found in the message"
    );

    CONTRACT_RULES.forEach((rule) => {
      if (clauses.some((clause) =>
        !isExplicitlyProtective(clause) && rule.pattern.test(clause)
      )) {
        findings.push({
          level: rule.level,
          title: rule.title,
          detail: rule.detail
        });
      }
    });

    const hasSalaryClause = /\b(?:salary|wage|basic pay|remuneration|compensation)\b/i.test(maskedText);
    const monthlySalary = getMonthlySalary(maskedText);
    const minimumSalary = Number(options?.minimumSalary);
    if (!hasSalaryClause || monthlySalary === null) {
      findings.push({
        level: "medium",
        title: "Monthly salary is missing or could not be read",
        detail: "Confirm the basic monthly salary and currency are explicit in the contract. OCR or wording differences can prevent this local checker from finding it."
      });
    } else if (Number.isFinite(minimumSalary) && minimumSalary > 0) {
      if (monthlySalary < minimumSalary) {
        findings.push({
          level: "high",
          title: "Monthly salary is below the comparison amount you entered",
          detail: `The text appears to state ${monthlySalary} per month, below your entered reference of ${minimumSalary}. This is only a comparison; confirm the correct current DMW minimum for this country and job category from an official source.`
        });
      }
    } else {
      findings.push({
        level: "medium",
        title: "Verify the salary against the current DMW standard",
        detail: `The text appears to state ${monthlySalary} per month. There is no single offline minimum that applies to every country and job category; verify the current DMW-approved minimum for this exact offer before signing.`
      });
    }

    if (!/\b(?:rest day|day off|weekly rest|weekly day off)\b/i.test(maskedText)) {
      findings.push({
        level: "medium",
        title: "Weekly rest-day terms not found",
        detail: "The checker did not find a clear rest-day clause. Ask for the weekly rest day to be stated in the contract and verify the applicable standard with DMW."
      });
    }

    const recruitmentMentioned = /\b(?:recruiter|recruitment|recruitment agency|manpower agency|job order|placement agency|employment agency)\b/i.test(maskedText);
    const licenseNumber = maskedText.match(/\b(?:dmw|poea)?\s*(?:license|licence)\s*(?:no\.?|number|#|:)\s*(?!not\b|none\b|n\/a\b|pending\b)([A-Z0-9][A-Z0-9/-]*\d[A-Z0-9/-]*)\b/i)?.[1];
    const hasLicenseNumber = licenseNumber && !["NOT", "NONE", "N/A", "PENDING"].includes(licenseNumber.toUpperCase());
    if (recruitmentMentioned && !hasLicenseNumber) {
      findings.push({
        level: "medium",
        title: "Recruiter license number not found in the provided text",
        detail: "A missing number in this text does not prove the recruiter is unlicensed. Get the agency's exact name and license details, then verify them through DMW's official channels."
      });
    }

    const uniqueFindings = [...new Map(findings.map((finding) =>
      [`${finding.title}:${finding.detail}`, finding]
    )).values()];
    const level = uniqueFindings.some(({ level: findingLevel }) => findingLevel === "high")
      ? "high"
      : uniqueFindings.length
        ? "medium"
        : "low";

    return {
      level,
      title: level === "high"
        ? "Contract or recruitment red flags found"
        : level === "medium"
          ? "Contract needs careful verification"
          : "No listed red flags found",
      summary: "This local checker is not legal advice and cannot verify the contract, recruiter, or current DMW standards. Confirm findings with DMW before signing or paying.",
      signals: uniqueFindings,
      links: []
    };
  }

  globalThis.OFWContractCheck = {
    analyze,
    maskSensitiveInfo
  };
})();
