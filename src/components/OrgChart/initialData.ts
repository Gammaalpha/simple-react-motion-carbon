import type { OrgState } from "./interfaces";

const initialData: OrgState = {
  managementDepartment: {
    id: "management-office",
    name: "Management Office",
    teams: [
      {
        id: "exec-lead",
        name: "Executive Leadership",
        members: ["Morgan Freeman", "Elena Voss"],
      },
      { id: "board", name: "Board of Directors", members: ["James Obi"] },
    ],
  },
  unassigned: ["Alex Kim", "Jordan Lee"],
  departments: [
    {
      id: "deptA",
      name: "Dept A",
      teams: [
        { id: "AA", name: "Team AA", members: ["Sarah Chen", "Marcus Webb"] },
        { id: "AB", name: "Team AB", members: ["Priya Nair", "Tom Hart"] },
        {
          id: "AC",
          name: "Team AC",
          members: ["Dana Cho"],
          allowTeamAddition: true,
          subTeams: [
            { id: "AC-1", name: "AI Research", members: ["Priya Nair"] },
            { id: "AC-2", name: "Internal Tools", members: ["Elena Voss"] },
          ],
        },
      ],
    },
    {
      id: "deptB",
      name: "Dept B",
      teams: [
        { id: "BA", name: "Team BA", members: ["Elena Voss", "James Obi"] },
        { id: "BB", name: "Team BB", members: ["Yuki Tan", "Carl M."] },
        { id: "BC", name: "Team BC", members: ["Mia Ferreira"] },
      ],
    },
    {
      id: "deptC",
      name: "Dept C",
      teams: [
        { id: "CA", name: "Team CA", members: ["Leo Park", "Nina Cross"] },
        { id: "CB", name: "Team CB", members: ["Aisha B.", "Tom Yu"] },
        { id: "CC", name: "Team CC", members: ["Diego R."] },
      ],
    },
  ],
};

export { initialData };
