class SocialTab {
  #panel;
  #links;
  #bonus;
  #gameState;
  constructor(panel, links, bonus, gameState) {
    this.#panel = panel;
    this.#links = links;
    this.#bonus = bonus;
    this.#gameState = gameState;
  }
  paint(arcana) {
    const isOpen = arcana && this.#gameState.isUnlocked(arcana);
    this.#panel.innerHTML = isOpen ? this.#page(arcana) : this.#list();
  }
  #list() {
    const unlocked = ARC_ORDER.filter((a) =>
      this.#gameState.isUnlocked(a),
    );
    if (!unlocked.length)
      return (
        `<h2>Social Links</h2><p class="lead">A Social Link shows ` +
        `here once you check off its first rank on the Schedule.</p>`
      );
    return (
      `<h2>Social Links</h2><div class="tw"><table><thead><tr>` +
      `<th>Arcana</th><th>With</th><th>Rank</th><th>Next rank-up</th>` +
      `</tr></thead><tbody>${unlocked.map((a) => this.#row(a)).join("")}` +
      `</tbody></table></div>`
    );
  }
  #row(arcana) {
    const { c, slug } = ARC[arcana];
    return (
      `<tr style="--c:${c}"><td><span class="pill">${arcana}</span>` +
      `</td><td><a class="pn" href="#social/${slug}">` +
      `${esc(this.#links[arcana].person)}</a></td><td class="n">` +
      `${this.#gameState.rank(arcana)}/${GameState.MAX_RANK}</td>` +
      `<td class="n">${this.#nextRankUpDate(arcana)}</td></tr>`
    );
  }
  #page(arcana) {
    return (
      this.#heading(arcana) +
      this.#nextRankUpSection(arcana) +
      this.#whatYouGet(arcana)
    );
  }
  #heading(arcana) {
    const link = this.#links[arcana];
    const story = link.story_ranks
      ? `<p class="lead">The story ranks this link.</p>`
      : "";
    return (
      `<div class="ph" style="--c:${ARC[arcana].c}">` +
      `${backLink("#social", "All Social Links")}<div class="phh"><span ` +
      `class="pill">${arcana}</span><h2>${esc(link.person)}</h2>` +
      `<span class="rank">Rank ${this.#gameState.rank(arcana)}/` +
      `${GameState.MAX_RANK}</span></div></div>${story}`
    );
  }
  #nextRankUpSection(arcana) {
    const date = this.#nextRankUpDate(arcana);
    return date ? `<h3>Next rank-up</h3><p>${date}</p>` : "";
  }
  #nextRankUpDate(arcana) {
    const line = this.#gameState.nextRankUp(arcana);
    return line
      ? `<a href="#day-${line.day.k}">${md(line.day)}</a>`
      : "";
  }
  #whatYouGet(arcana) {
    const { fact, source } = this.#bonus;
    return (
      `<h3>What you get</h3><p>` +
      `${esc(fact.replace("{arcana}", arcana))} (<a href="${source.url}" ` +
      `target="_blank" rel="noopener">${esc(source.name)}</a>).</p>` +
      this.#reward(arcana)
    );
  }
  #reward(arcana) {
    const { rank_10_persona: persona, rank_10_item: item } =
      this.#links[arcana];
    const reward =
      `<p>At rank ${GameState.MAX_RANK} you can fuse ${pn(persona)}` +
      `${item ? `, and you get the item ${esc(item)}` : ""}.</p>`;
    if (this.#gameState.isMaxed(arcana)) return reward;
    return (
      `<details class="reveal"><summary>A reward waits at rank ` +
      `${GameState.MAX_RANK}</summary>${reward}</details>`
    );
  }
}
