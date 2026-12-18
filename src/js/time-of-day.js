export class UnknownTimeOfDay extends Error {
  constructor(timeOfDay) {
    super(`"${timeOfDay}" is not a time of day`);
  }
}
