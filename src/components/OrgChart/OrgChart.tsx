import {
  ChevronRight,
  Draggable,
  Close,
  Add,
  //   Tag,
  UserAvatar,
} from "@carbon/icons-react";
import { Layer, Tile, TextInput, Button } from "@carbon/react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useRef, useCallback } from "react";
import type { OrgState, Team } from "./interfaces";
import MemberItem from "./MemberItem";
import { initialData } from "./initialData";
import "./OrgChart.scss";
import {
  deepClone,
  findAndRemoveTeam,
  removeMember,
  collectAllTeams,
} from "./utils";

export default function OrgChart() {
  const [state, setState] = useState<OrgState>(deepClone(initialData));

  const [draggingName, setDraggingName] = useState<string | null>(null);
  const [draggingTeamId, setDraggingTeamId] = useState<string | null>(null);
  const [overTeamId, setOverTeamId] = useState<string | null>(null);
  const [overDeptId, setOverDeptId] = useState<string | null>(null);
  const [isOverUnassigned, setIsOverUnassigned] = useState(false);
  const [addingSubTeamToId, setAddingSubTeamToId] = useState<string | null>(
    null,
  );
  const [newSubTeamName, setNewSubTeamName] = useState("");

  const dragRef = useRef<{ name: string | null; teamId: string | null }>({
    name: null,
    teamId: null,
  });

  const handleDragEnd = useCallback(() => {
    setDraggingName(null);
    setDraggingTeamId(null);
    setOverTeamId(null);
    setOverDeptId(null);
    setIsOverUnassigned(false);
    dragRef.current = { name: null, teamId: null };
  }, []);

  const handleMemberDragStart = (e: React.DragEvent, name: string) => {
    setDraggingName(name);
    dragRef.current = { name, teamId: null };
    e.dataTransfer.effectAllowed = "move";
  };

  const handleTeamDragStart = (e: React.DragEvent, teamId: string) => {
    e.stopPropagation();
    setDraggingTeamId(teamId);
    dragRef.current = { name: null, teamId };
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropOnDept = (e: React.DragEvent, toDeptId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const teamId = dragRef.current.teamId;
    if (!teamId) return;
    setState((prev) => {
      const next = deepClone(prev);
      const team = findAndRemoveTeam(next, teamId);
      if (team) {
        if (next.managementDepartment.id === toDeptId)
          next.managementDepartment.teams.push(team);
        else {
          const dept = next.departments.find((d) => d.id === toDeptId);
          if (dept) dept.teams.push(team);
        }
      }
      return next;
    });
    handleDragEnd();
  };

  const handleDropOnTeam = (e: React.DragEvent, toTeamId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const name = dragRef.current.name;
    const movingTeamId = dragRef.current.teamId;
    setState((prev) => {
      const next = deepClone(prev);
      if (name) {
        removeMember(next, name);
        const allTeams = collectAllTeams(next);
        const targetTeam = allTeams.find((t) => t.id === toTeamId);
        if (targetTeam) targetTeam.members.push(name);
      } else if (movingTeamId && movingTeamId !== toTeamId) {
        const teamToMove = findAndRemoveTeam(next, movingTeamId);
        if (teamToMove) {
          const allTeams = collectAllTeams(next);
          const targetTeam = allTeams.find((t) => t.id === toTeamId);
          if (targetTeam) {
            if (!targetTeam.subTeams) targetTeam.subTeams = [];
            targetTeam.subTeams.push(teamToMove);
          }
        }
      }
      return next;
    });
    handleDragEnd();
  };

  const handleDropOnUnassigned = (e: React.DragEvent) => {
    e.preventDefault();
    const name = dragRef.current.name;
    if (!name) return;
    setState((prev) => {
      const next = deepClone(prev);
      removeMember(next, name);
      if (!next.unassigned.includes(name)) next.unassigned.push(name);
      return next;
    });
    handleDragEnd();
  };

  const unassignMember = (name: string) => {
    setState((prev) => {
      const next = deepClone(prev);
      removeMember(next, name);
      next.unassigned.push(name);
      return next;
    });
  };

  const handleAddSubTeam = (parentTeamId: string) => {
    const name = newSubTeamName.trim();
    if (!name) return;
    setState((prev) => {
      const next = deepClone(prev);
      const allTeams = collectAllTeams(next);
      const parent = allTeams.find((t) => t.id === parentTeamId);
      if (parent) {
        if (!parent.subTeams) parent.subTeams = [];
        parent.subTeams.push({
          id: `${parentTeamId}-${Date.now()}`,
          name,
          members: [],
        });
      }
      return next;
    });
    setNewSubTeamName("");
    setAddingSubTeamToId(null);
  };

  // ── Recursive team renderer ─────────────────────────────────────────────
  const renderTeam = (team: Team, depth = 0) => {
    const isOver =
      overTeamId === team.id &&
      (draggingName !== null ||
        (draggingTeamId !== null && draggingTeamId !== team.id));

    const isDraggingThis = draggingTeamId === team.id;

    return (
      <motion.div
        key={team.id}
        draggable
        onDragStart={(e) => handleTeamDragStart(e as any, team.id)}
        onDragEnd={handleDragEnd}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOverTeamId(team.id);
        }}
        onDragLeave={() => setOverTeamId(null)}
        onDrop={(e) => handleDropOnTeam(e as any, team.id)}
        layout
        className={`team-wrapper ${
          depth > 0 ? "team-wrapper--nested" : ""
        } ${isDraggingThis ? "team-wrapper--dragging" : ""}`}
      >
        <Layer level={depth > 0 ? 2 : 1}>
          <Tile
            className={`team-tile ${
              depth > 0 ? "team-tile--nested" : ""
            } ${isOver ? "team-tile--over" : ""}`}
          >
            {/* Team header */}
            <div className="team-header">
              <div className="team-header__left">
                <ChevronRight size={12} className="team-header__icon" />

                <span className="team-header__title">{team.name}</span>
              </div>

              <Draggable size={14} className="team-header__drag" />
            </div>

            {/* Members */}
            <div className="team-members">
              <AnimatePresence mode="popLayout">
                {team.members.map((name) => (
                  <MemberItem
                    key={name}
                    name={name}
                    isDragging={draggingName === name}
                    onDragStart={handleMemberDragStart}
                    onDragEnd={handleDragEnd}
                    onUnassign={unassignMember}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Sub-teams */}
            {team.subTeams && team.subTeams.length > 0 && (
              <div className="team-subteams">
                {team.subTeams.map((sub) => renderTeam(sub, depth + 1))}
              </div>
            )}

            {/* Add sub-team */}
            {team.allowTeamAddition && (
              <div className="team-add-subteam">
                {addingSubTeamToId === team.id ? (
                  <div className="team-add-subteam__form">
                    <TextInput
                      id={`new-subteam-${team.id}`}
                      labelText=""
                      hideLabel
                      size="sm"
                      placeholder="Sub-team name…"
                      value={newSubTeamName}
                      autoFocus
                      className="team-add-subteam__input"
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setNewSubTeamName(e.target.value)
                      }
                      onKeyDown={(e: React.KeyboardEvent) => {
                        if (e.key === "Enter") {
                          handleAddSubTeam(team.id);
                        }

                        if (e.key === "Escape") {
                          setAddingSubTeamToId(null);
                          setNewSubTeamName("");
                        }
                      }}
                    />

                    <Button
                      kind="primary"
                      size="sm"
                      onClick={() => handleAddSubTeam(team.id)}
                    >
                      Add
                    </Button>

                    <Button
                      kind="ghost"
                      size="sm"
                      hasIconOnly
                      renderIcon={Close}
                      iconDescription="Cancel"
                      onClick={() => {
                        setAddingSubTeamToId(null);
                        setNewSubTeamName("");
                      }}
                    />
                  </div>
                ) : (
                  <Button
                    kind="ghost"
                    size="sm"
                    renderIcon={Add}
                    className="team-add-subteam__button"
                    onClick={(e: React.MouseEvent) => {
                      e.stopPropagation();
                      setAddingSubTeamToId(team.id);
                    }}
                  >
                    Add sub-team
                  </Button>
                )}
              </div>
            )}
          </Tile>
        </Layer>
      </motion.div>
    );
  };

  return (
    <div className="org-chart">
      {/* Header */}
      <header className="org-chart__header">
        <h1 className="org-chart__title">Organization Chart</h1>

        <p className="org-chart__subtitle">
          Drag members between teams · Drag teams between departments
        </p>
      </header>

      {/* Management */}
      <div className="management-section">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setOverDeptId(state.managementDepartment.id);
          }}
          onDragLeave={() => setOverDeptId(null)}
          onDrop={(e) => handleDropOnDept(e, state.managementDepartment.id)}
          className={`management-card dept-drop-zone ${
            overDeptId === state.managementDepartment.id && draggingTeamId
              ? "dept-drop-zone--over"
              : ""
          }`}
        >
          <p className="management-title">{state.managementDepartment.name}</p>

          <div className="management-teams">
            {state.managementDepartment.teams.map((t) => renderTeam(t))}
          </div>
        </div>

        <div className="management-connector" />
      </div>

      {/* Departments */}
      <div className="departments">
        {state.departments.map((dept, di) => (
          <div className="center-column">
            {di === 0 && <div className=" horizontal horizontal-right" />}
            {di > 0 && di < state.departments.length - 1 && (
              <div className="horizontal horizontal-mid" />
            )}
            {di === state.departments.length - 1 && (
              <div className="horizontal horizontal-left" />
            )}

            <div className="management-connector" />
            <motion.div
              key={dept.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOverDeptId(dept.id);
              }}
              onDragLeave={() => setOverDeptId(null)}
              onDrop={(e) => handleDropOnDept(e, dept.id)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: di * 0.06,
              }}
              className={`department-card dept-drop-zone ${
                overDeptId === dept.id && draggingTeamId
                  ? "dept-drop-zone--over"
                  : ""
              }`}
            >
              <div className="department-header">
                <span className="department-title">{dept.name}</span>
                {dept.teams.length} {dept.teams.length === 1 ? "team" : "teams"}
              </div>

              <div className="department-teams">
                {dept.teams.map((t) => renderTeam(t))}
              </div>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Unassigned */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsOverUnassigned(true);
        }}
        onDragLeave={() => setIsOverUnassigned(false)}
        onDrop={handleDropOnUnassigned}
        className={`unassigned ${isOverUnassigned ? "unassigned--over" : ""}`}
      >
        <div className="unassigned-header">
          <span className="unassigned-title">Available Talent</span>
          {state.unassigned.length} unassigned
        </div>

        <div className="unassigned-members">
          <AnimatePresence mode="popLayout">
            {state.unassigned.map((name) => (
              <motion.div
                key={name}
                draggable
                onDragStart={(e) => handleMemberDragStart(e as any, name)}
                onDragEnd={handleDragEnd}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{
                  opacity: draggingName === name ? 0.2 : 1,
                  scale: 1,
                }}
                exit={{ opacity: 0, scale: 0.92 }}
                className="unassigned-member"
              >
                <div>
                  <UserAvatar size={12} className="unassigned-tag__icon" />
                  {name}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {state.unassigned.length === 0 && (
            <span className="unassigned-empty">
              Drop members here to unassign them
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
