/**
 * Tool definitions for Qlik Answers management
 * Cloud-only feature for AI assistants
 */

export const ANSWERS_TOOLS = {
  qlik_answers_list_assistants: {
    name: 'qlik_answers_list_assistants',
    description: 'List Qlik Answers AI assistants',
    inputSchema: {
      type: 'object',
      properties: {
        search: {
          type: 'string',
          description: 'Search assistants by name'
        },
        limit: {
          type: 'number',
          default: 50,
          description: 'Maximum number of assistants to return'
        },
        offset: {
          type: 'number',
          default: 0,
          description: 'Offset for pagination'
        },
        spaceId: {
          type: 'string',
          description: 'Filter by space ID'
        }
      }
    },
    cloudOnly: true
  },

  qlik_answers_get_assistant: {
    name: 'qlik_answers_get_assistant',
    description: 'Get details of a specific assistant',
    inputSchema: {
      type: 'object',
      properties: {
        assistantId: {
          type: 'string',
          description: 'Assistant ID'
        }
      },
      required: ['assistantId']
    },
    cloudOnly: true
  }
};
