import type { OrgState, Team } from "./interfaces";

function deepClone<T>(o: T): T {
  return JSON.parse(JSON.stringify(o));
}

function collectAllTeams(state: OrgState): Team[] {
  const all: Team[] = [];
  function collect(teams: Team[]) {
    teams.forEach((t) => {
      all.push(t);
      if (t.subTeams) collect(t.subTeams);
    });
  }
  collect(state.managementDepartment.teams);
  state.departments.forEach((d) => collect(d.teams));
  return all;
}

// Recursive helper to remove a member from any team level
function removeMemberFromTeams(teams: Team[], name: string) {
  teams.forEach((t) => {
    t.members = t.members.filter((m) => m !== name);
    if (t.subTeams) removeMemberFromTeams(t.subTeams, name);
  });
}

function removeMember(state: OrgState, name: string): void {
  state.unassigned = state.unassigned.filter((m) => m !== name);
  removeMemberFromTeams(state.managementDepartment.teams, name);
  state.departments.forEach((d) => removeMemberFromTeams(d.teams, name));
}

// Recursive helper to find and pull a team out of the hierarchy
function findAndRemoveTeamRecursive(
  teams: Team[],
  teamId: string,
): Team | null {
  for (let i = 0; i < teams.length; i++) {
    if (teams[i].id === teamId) {
      return teams.splice(i, 1)[0];
    }
    if (teams[i].subTeams) {
      const found = findAndRemoveTeamRecursive(teams[i].subTeams!, teamId);
      if (found) return found;
    }
  }
  return null;
}

function findAndRemoveTeam(state: OrgState, teamId: string): Team | null {
  const fromCeo = findAndRemoveTeamRecursive(
    state.managementDepartment.teams,
    teamId,
  );
  if (fromCeo) return fromCeo;

  for (const dept of state.departments) {
    const found = findAndRemoveTeamRecursive(dept.teams, teamId);
    if (found) return found;
  }
  return null;
}

// Recursive helper to find a specific team to push a member into
function findTeamById(teams: Team[], id: string): Team | undefined {
  for (const t of teams) {
    if (t.id === id) return t;
    if (t.subTeams) {
      const found = findTeamById(t.subTeams, id);
      if (found) return found;
    }
  }
}

export {
  deepClone,
  collectAllTeams,
  removeMember,
  removeMemberFromTeams,
  findAndRemoveTeam,
  findTeamById,
};
