import { personRepository } from "../repositories/person.repository";
import { statsRepository } from "../repositories/stats.repository";

export class PersonService {
  async search(query: string) {
    if (!query || query.trim().length < 2) {
      return { people: [], companies: [], skills: [], projects: [] };
    }
    return personRepository.search(query.trim());
  }

  async getProfile(id: string) {
    const profile = await personRepository.findById(id);
    if (!profile) throw new Error(`Person with id "${id}" not found`);
    return profile;
  }

  async getNetwork(personId: string) {
    return personRepository.findNetworkWithin2Hops(personId);
  }

  async getRecommendations(personId: string) {
    const [skillRecs, mentorRecs, undiscovered] = await Promise.all([
      personRepository.getSkillRecommendations(personId),
      personRepository.getMentorRecommendations(personId),
      personRepository.getUndiscoveredConnections(personId),
    ]);
    return { skillBased: skillRecs, mentors: mentorRecs, undiscovered };
  }

  async getPath(fromId: string, toId: string) {
    if (fromId === toId)
      throw new Error("Source and target must be different people");
    return personRepository.findShortestPath(fromId, toId);
  }

  async getCompanyNetwork(personId: string) {
    return personRepository.getCompanyNetwork(personId);
  }

  async getAllPeople(limit = 50, skip = 0) {
    return personRepository.findAll(limit, skip);
  }

  async getAllCompanies() {
    return personRepository.getAllCompanies();
  }

  async getAllSkills() {
    return personRepository.getAllSkills();
  }

  async getAllProjects() {
    return personRepository.getAllProjects();
  }

  async getDashboardStats() {
    return statsRepository.getDashboardStats();
  }
}

export const personService = new PersonService();
