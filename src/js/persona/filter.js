export class PersonaFilter {
  constructor({ search = "", arcana = null } = {}) {
    this.search = search.trim().toLowerCase();
    this.arcana = arcana;
  }

  shows(persona) {
    if (this.arcana && persona.arcana !== this.arcana) return false;
    if (this.#matches(persona.name)) return true;

    return this.#skillsMatching(persona).length > 0;
  }

  skillsFound(persona) {
    if (this.#matches(persona.name)) return [];

    return this.#skillsMatching(persona);
  }

  #skillsMatching(persona) {
    return persona.skills.filter((skill) => this.#matches(skill.name));
  }

  #matches(name) {
    return name.toLowerCase().includes(this.search);
  }
}
