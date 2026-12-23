/* Themes are assigned to each recommendation in testimonials.html. */
const recommendationThemes = [
  {
    "id": "BA",
    "label": "Business Analysis",
    "name": "Lyndsey Paxton",
    "company": "Resimac",
    "role": "Developer Manager",
    "ianRole": "Business Analyst",
    "roleSource": "Recommendation",
    "quote": "In his role as Business Analyst, Ian performed detailed analysis of our business and in the process became a subject matter expert across many areas of the business."
  },
  {
    "id": "B",
    "label": "Business and lending knowledge",
    "name": "Rima Eastwood",
    "company": "Resimac",
    "role": "Head of Customer Care and Loan Variations",
    "ianRole": "Head of Transformation",
    "roleSource": "Career timeline estimate",
    "quote": "He quickly became and remains a trusted advisor for myself and my colleagues at all levels."
  },
  {
    "id": "D",
    "label": "Project delivery",
    "name": "Sean Jolly",
    "company": "Pepper Money",
    "role": "Salesforce Specialist",
    "ianRole": "Project Manager",
    "roleSource": "Recommendation",
    "quote": "As a Project Manager he is focused on meeting project deadlines, while aiming to exceed business expectations whenever possible in terms of both scope and quality."
  },
  {
    "id": "T",
    "label": "Technical expertise",
    "name": "Robert Perkins",
    "company": "Charles Schwab Europe",
    "role": "Analyst Programmer",
    "ianRole": "Senior Technical Consultant",
    "roleSource": "Career timeline estimate",
    "quote": "Ian was very knowledgeable in all areas of the business and software development and rose to a level of consultant in specific key business functions."
  },
  {
    "id": "P",
    "label": "Analysis and problem-solving",
    "name": "Brian Healy",
    "company": "Resimac",
    "role": "Automation Engineer",
    "ianRole": "Head of Transformation",
    "roleSource": "Career timeline estimate",
    "quote": "Ian has great technical knowledge, aligned with a strong grasp of the business, which allows him to solve problems extremely efficiently."
  },
  {
    "id": "C",
    "label": "Communication and collaboration",
    "name": "Arun Nair",
    "company": "HomeLoans",
    "role": "Head of Consulting",
    "ianRole": "Program Manager",
    "roleSource": "Recommendation",
    "quote": "Ian's collaborative approach made him an indispensable member of our team."
  },
  {
    "id": "W",
    "label": "Professionalism and work ethic",
    "name": "Kumar Amit",
    "company": "GE Capital",
    "role": "Senior Quality Specialist",
    "ianRole": "Senior Developer & Business Analyst",
    "roleSource": "Career timeline estimate",
    "quote": "At all times Ian's professional attitude and work ethic were above reproach."
  },
  {
    "id": "L",
    "label": "Leadership and mentoring",
    "name": "Sameera Maha Arachchige, PhD",
    "company": "Resimac",
    "role": "Senior Business Data Analyst",
    "ianRole": "Head of Transformation",
    "roleSource": "Recommendation",
    "quote": "I was directly reporting to Ian when he was the Head of Transformation at Resimac and he was a role model for me during my career at Resimac."
  },
  {
    "id": "Q",
    "label": "Quality and delivery standards",
    "name": "Trent Imeson",
    "company": "Pepper",
    "role": "Support Specialist",
    "ianRole": "Project Manager (PMO)",
    "roleSource": "Career timeline estimate",
    "quote": "In my time at working at Pepper I observed Ian delivering multiple projects on budget and ahead of schedule without compromising scope or quality."
  },
  {
    "id": "E",
    "label": "Attention to detail and documentation",
    "name": "Lyndsey Paxton",
    "company": "Resimac",
    "role": "Developer Manager",
    "ianRole": "Business Analyst",
    "roleSource": "Recommendation",
    "quote": "This was reflected in the thorough specifications which Ian produced as well as the meetings and workshops which he ran."
  },
  {
    "id": "A",
    "label": "Adaptability and pragmatism",
    "name": "Lee Dare",
    "company": "Pepper",
    "role": "Enterprise Software Consultant",
    "ianRole": "Project Manager",
    "roleSource": "Recommendation",
    "quote": "He will also flex between highly governed or immediate PM styles as the project requirements dictate."
  },
  {
    "id": "U",
    "label": "Customer focus",
    "name": "Victoria Kruse",
    "company": "Resimac",
    "role": "Lending & Recoveries Pro",
    "ianRole": "Head of Transformation / Product Owner",
    "roleSource": "Recommendation",
    "quote": "Ian is a pleasure to deal with, has a strong focus on the business and our customers, along with a friendly and professional nature."
  },
  {
    "id": "S",
    "label": "Strategic thinking",
    "name": "Myles De Air, CFA",
    "company": "Pepper Group",
    "role": "Portfolio Management and Advisory",
    "ianRole": "IT Manager / Project Manager (PMO)",
    "roleSource": "Career timeline estimate",
    "quote": "He is very focused and managed to achieve shorter term targets without losing sight of the ultimate strategic goals."
  },
  {
    "id": "M",
    "label": "Planning, deadlines and budgets",
    "name": "Prashant Jha",
    "company": "Resimac",
    "role": "IT Risk and Governance Manager",
    "ianRole": "Head of Transformation",
    "roleSource": "Recommendation",
    "quote": "His approach towards project planning, tracking, execution, stakeholder and vendor management is exceptional"
  },
  {
    "id": "R",
    "label": "Risk awareness and governance",
    "name": "Kimberley Butterfield",
    "company": "Resimac",
    "role": "Senior Project Manager",
    "ianRole": "Head of Transformation",
    "roleSource": "Career timeline estimate",
    "quote": "He's got a wealth of knowledge and a pragmatic, risk aware and customer experience driven outlook: perfect blend for catering to all the key players."
  }
];

(() => {
  const section = document.getElementById("themes");
  const options = document.getElementById("theme-options");
  const picker = document.getElementById("theme-picker");
  const slide = document.getElementById("theme-slide");
  const position = document.getElementById("theme-position");
  const clear = document.getElementById("clear-theme");
  const count = document.getElementById("recommendation-count");
  const heading = document.getElementById("feedback-heading");
  const cards = [...document.querySelectorAll(".recommendations .quote-card")];
  if (!section || !options || !picker || !slide || !position || !clear || !count || !heading || !cards.length) return;

  const tags = cards.map(card => new Set(card.dataset.themes.split(" ")));
  const totals = Object.fromEntries(recommendationThemes.map(theme => [
    theme.id, tags.filter(tag => tag.has(theme.id)).length
  ]));
  let current = 0;
  let selected = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function moveToFeedback() {
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
  }

  function updateFilter(id) {
    selected = id;
    const theme = recommendationThemes.find(item => item.id === selected);
    let visible = 0;
    cards.forEach((card, index) => {
      const matches = !theme || tags[index].has(theme.id);
      card.hidden = !matches;
      if (matches) visible++;
    });
    clear.hidden = !theme;
    optionButtons.forEach((button, index) => {
      button.setAttribute("aria-pressed", String(recommendationThemes[index].id === selected));
    });
    count.replaceChildren();
    if (theme) {
      count.textContent = `${visible} of ${cards.length} recommendations · ${theme.label}`;
    } else {
      const link = element("a", "", "LinkedIn");
      link.href = "https://www.linkedin.com/in/iansmithpm/";
      count.append(`${cards.length} recommendations from `, link, ", most recent first.");
    }
  }

  const optionButtons = recommendationThemes.map((theme, index) => {
    const button = element("button", "theme-option");
    button.type = "button";
    const largest = Math.max(...Object.values(totals));
    const smallest = Math.min(...Object.values(totals));
    const weight = Math.round(3 * (totals[theme.id] - smallest) / Math.max(1, largest - smallest));
    button.classList.add(`theme-weight-${weight}`);
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${theme.label}, ${totals[theme.id]} recommendations`);
    button.append(element("span", "theme-option-name", theme.label),
      element("span", "theme-option-count", String(totals[theme.id])));
    button.addEventListener("click", () => {
      showSlide(index);
      updateFilter(theme.id);
    });
    options.append(button);
    return button;
  });

  function showSlide(index) {
    current = (index + recommendationThemes.length) % recommendationThemes.length;
    const theme = recommendationThemes[current];
    optionButtons.forEach((button, i) => {
      if (i === current) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    const card = element("article", "theme-feature");
    const label = element("p", "theme-feature-label", `${totals[theme.id]} relevant recommendations`);
    const title = element("h3", "", theme.label);
    const quote = element("blockquote", "", `“${theme.quote}”`);
    const attribution = element("p", "theme-author");
    const authorLink = cards.map(card => card.querySelector(".author-link"))
      .find(link => link?.textContent.trim() === theme.name);
    if (authorLink) attribution.append(authorLink.cloneNode(true));
    else attribution.textContent = theme.name;
    const details = element("dl", "theme-details");
    [["Company or project", theme.company], ["Colleague’s role", theme.role], ["Ian’s role", theme.ianRole]].forEach(([term, value]) => {
      const row = element("div", "");
      row.append(element("dt", "", term), element("dd", "", value));
      details.append(row);
    });
    const note = element("p", "theme-note", "Colleague roles may reflect their LinkedIn profiles. Estimated roles draw on the career history and other recommendations.");
    const action = element("button", "theme-action", "Show related recommendations →");
    action.type = "button";
    action.setAttribute("aria-label", `Show recommendations for ${theme.label}`);
    action.addEventListener("click", () => {
      updateFilter(theme.id);
      moveToFeedback();
    });
    card.append(label, title, quote, attribution, details, note, action);
    slide.replaceChildren(card);
    position.textContent = `${current + 1} of ${recommendationThemes.length}`;
  }

  document.getElementById("theme-prev").addEventListener("click", () => showSlide(current - 1));
  document.getElementById("theme-next").addEventListener("click", () => showSlide(current + 1));
  clear.addEventListener("click", () => {
    updateFilter(null);
    moveToFeedback();
  });
  showSlide(0);
  section.hidden = false;
})();
