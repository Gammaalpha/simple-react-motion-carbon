export interface Team {
  id: string;
  name: string;
  members: string[];
  subTeams?: Team[];
  allowTeamAddition?: boolean;
}

export interface Department {
  id: string;
  name: string;
  teams: Team[];
}

export interface OrgState {
  unassigned: string[];
  managementDepartment: Department; // Updated: Now a full Department
  departments: Department[];
}

export interface MemberItemProps {
  name: string;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent, name: string) => void;
  onDragEnd: () => void;
  onUnassign: (name: string) => void;
}
