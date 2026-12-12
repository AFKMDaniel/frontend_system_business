export const ROUTES = {
  login: '/login',
  register: '/register',
  home: '/',
  forbidden: '/forbidden',
  team: '/teams/:teamId',
  teamTask: '/teams/:teamId/tasks/:taskId',
  teamProcesses: '/teams/:teamId/processes',
  teamStages: '/teams/:teamId/processes/stages',
  teamTransitions: '/teams/:teamId/processes/transitions',
  teamMembers: '/teams/:teamId/members',
  teamMeetings: '/teams/:teamId/meetings',
} as const
