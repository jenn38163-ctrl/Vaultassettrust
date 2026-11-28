import { getAccessToken } from './FirebaseAuth';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface TaskList {
  id: string;
  title: string;
  updated: string;
  selfLink: string;
}

export interface Task {
  id: string;
  title: string;
  updated: string;
  selfLink: string;
  status: 'needsAction' | 'completed';
  notes?: string;
  due?: string;
  completed?: string;
  priority?: TaskPriority;
  parentTaskId?: string;
}

class GoogleTasksService {
  private baseUrl = 'https://tasks.googleapis.com/tasks/v1';

  private async getHeaders() {
    const token = await getAccessToken();
    if (!token) throw new Error('No access token available');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  private parseMetadata(notes?: string): { priority?: TaskPriority; parentTaskId?: string; cleanNotes?: string } {
    if (!notes) return {};
    
    let priority: TaskPriority | undefined;
    let parentTaskId: string | undefined;
    let cleanNotes = notes;

    // Parse Priority: [P:Priority]
    const priorityMatch = cleanNotes.match(/^\[P:(Low|Medium|High|Critical)\]/);
    if (priorityMatch) {
      priority = priorityMatch[1] as TaskPriority;
      cleanNotes = cleanNotes.replace(/^\[P:(Low|Medium|High|Critical)\]\s*/, '');
    }

    // Parse Dependency: [D:ParentTaskId]
    const dependencyMatch = cleanNotes.match(/^\[D:([^\]]+)\]/);
    if (dependencyMatch) {
      parentTaskId = dependencyMatch[1];
      cleanNotes = cleanNotes.replace(/^\[D:[^\]]+\]\s*/, '');
    }

    return { priority, parentTaskId, cleanNotes };
  }

  private stringifyMetadata(priority?: TaskPriority, parentTaskId?: string, notes?: string): string {
    let metadata = '';
    if (priority) metadata += `[P:${priority}]`;
    if (parentTaskId) metadata += `[D:${parentTaskId}]`;
    
    if (metadata) {
      return `${metadata} ${notes || ''}`.trim();
    }
    return notes || '';
  }

  async fetchTaskLists(): Promise<TaskList[]> {
    const headers = await this.getHeaders();
    const response = await fetch(`${this.baseUrl}/users/@me/lists`, { headers });
    if (!response.ok) throw new Error('Failed to fetch task lists');
    const data = await response.json();
    return data.items || [];
  }

  async fetchTasks(taskListId: string): Promise<Task[]> {
    const headers = await this.getHeaders();
    const response = await fetch(`${this.baseUrl}/lists/${taskListId}/tasks`, { headers });
    if (!response.ok) throw new Error('Failed to fetch tasks');
    const data = await response.json();
    const items = data.items || [];
    
    return items.map((item: any) => {
      const { priority, parentTaskId, cleanNotes } = this.parseMetadata(item.notes);
      return {
        ...item,
        priority,
        parentTaskId,
        notes: cleanNotes
      };
    });
  }

  async createTask(taskListId: string, title: string, notes?: string, priority?: TaskPriority, parentTaskId?: string): Promise<Task> {
    const headers = await this.getHeaders();
    const fullNotes = this.stringifyMetadata(priority, parentTaskId, notes);
    const response = await fetch(`${this.baseUrl}/lists/${taskListId}/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title, notes: fullNotes }),
    });
    if (!response.ok) throw new Error('Failed to create task');
    const newTask = await response.json();
    const parsed = this.parseMetadata(newTask.notes);
    return { ...newTask, priority: parsed.priority, parentTaskId: parsed.parentTaskId, notes: parsed.cleanNotes };
  }

  async updateTask(taskListId: string, taskId: string, task: Partial<Task>): Promise<Task> {
    const headers = await this.getHeaders();
    const response = await fetch(`${this.baseUrl}/lists/${taskListId}/tasks/${taskId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(task),
    });
    if (!response.ok) throw new Error('Failed to update task');
    return await response.json();
  }

  async deleteTask(taskListId: string, taskId: string): Promise<void> {
    const headers = await this.getHeaders();
    const response = await fetch(`${this.baseUrl}/lists/${taskListId}/tasks/${taskId}`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok) throw new Error('Failed to delete task');
  }

  async toggleTaskStatus(taskListId: string, taskId: string, currentStatus: 'needsAction' | 'completed'): Promise<Task> {
    const newStatus = currentStatus === 'completed' ? 'needsAction' : 'completed';
    return this.updateTask(taskListId, taskId, { status: newStatus });
  }
}

export const googleTasksService = new GoogleTasksService();
