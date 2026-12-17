export class PersonaFilter {
  search = $state("");
  arcana = $state(null);

  shows(persona) {
    if (!this.#isPicked(persona.arcana)) return false;

    return this.#matches(persona.name) || this.skillsFound(persona).length > 0;
  }

  skillsFound(persona) {
    if (this.#matches(persona.name)) return [];

    return persona.skills.filter(({ skill }) => this.#matches(skill.name));
  }

  #isPicked(arcana) {
    return this.arcana === null || this.arcana === arcana;
  }

  #matches(name) {
    const searchText = this.search.trim().toLowerCase();

    return name.toLowerCase().includes(searchText);
  }
}
