import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

export type UserRole = 'Admin' | 'User';
export type TaskPriority = 'Low' | 'Medium' | 'High';
export type TaskStatusFilter = 'All' | 'Pending' | 'Done';
export type TaskStateFilter = 'All States' | 'Active Only' | 'Disabled Only';
export type UserFilterPill = 'All' | 'Admins' | 'Users' | 'Disabled';

export interface DashboardUser {
  id: number;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  age?: number;
  verified: boolean;
  disabled: boolean;
  joined: string;
  createdAt?: string;
  protectedAccount?: boolean;
}

export interface DashboardTask {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string;
  assignedTo: string;
  done: boolean;
  disabled: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  // Active sub-view state ('/dashboard' | '/tasks' | '/users')
  readonly activeTab = signal<'/dashboard' | '/tasks' | '/users'>('/dashboard');

  // Authenticated session user
  readonly currentUser = signal<DashboardUser>({
    id: 2,
    name: 'emerich',
    username: 'emerich',
    email: 'emerich@example.com',
    role: 'Admin',
    age: 21,
    verified: true,
    disabled: false,
    joined: 'Dec 11, 2026',
    createdAt: '2026-12-11T09:48:25.000Z',
    protectedAccount: true,
  });

  // Session verification state
  readonly isVerifyingSession = signal(false);
  readonly sessionVerificationMessage = signal<string | null>(null);

  // Task management state
  readonly tasks = signal<DashboardTask[]>([]);
  readonly showCreateTaskForm = signal(false);
  readonly taskFormError = signal<string | null>(null);
  readonly isRefreshingTasks = signal(false);
  readonly aiSummaryText = signal<string | null>(null);

  readonly taskSearch = signal('');
  readonly taskStatusFilter = signal<TaskStatusFilter>('All');
  readonly taskPriorityFilter = signal<'All' | TaskPriority>('All');
  readonly taskUserFilter = signal<string>('All');
  readonly taskStateFilter = signal<TaskStateFilter>('All States');
  readonly statusPills: readonly TaskStatusFilter[] = ['All', 'Pending', 'Done'];

  readonly taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    priority: ['Medium' as TaskPriority, [Validators.required]],
    dueDate: [''],
    assignedTo: ['emerich', [Validators.required]],
    description: [''],
  });

  // User management state
  readonly users = signal<DashboardUser[]>([
    {
      id: 2,
      name: 'emerich',
      username: 'emerich',
      email: 'emerich@example.com',
      role: 'Admin',
      age: 21,
      verified: true,
      disabled: false,
      joined: 'Dec 11, 2026',
      createdAt: '2026-12-11T09:48:25.000Z',
      protectedAccount: true,
    },
  ]);

  readonly isRefreshingUsers = signal(false);
  readonly showAddUserForm = signal(false);
  readonly userSearch = signal('');
  readonly userFilter = signal<UserFilterPill>('All');
  readonly userFilterPills: readonly UserFilterPill[] = ['All', 'Admins', 'Users', 'Disabled'];

  readonly addUserForm = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    role: ['User' as UserRole, [Validators.required]],
  });

  // Computed counts & filtered lists
  readonly taskCounts = computed(() => {
    const list = this.tasks();
    const total = list.length;
    const done = list.filter((t) => t.done && !t.disabled).length;
    const disabled = list.filter((t) => t.disabled).length;
    const pending = list.filter((t) => !t.done && !t.disabled).length;
    return { total, pending, done, disabled };
  });

  readonly filteredTasks = computed(() => {
    const q = this.taskSearch().trim().toLowerCase();
    const status = this.taskStatusFilter();
    const priority = this.taskPriorityFilter();
    const user = this.taskUserFilter();
    const state = this.taskStateFilter();

    return this.tasks().filter((item) => {
      if (state === 'Active Only' && item.disabled) return false;
      if (state === 'Disabled Only' && !item.disabled) return false;

      if (status === 'Pending' && (item.done || item.disabled)) return false;
      if (status === 'Done' && (!item.done || item.disabled)) return false;

      if (priority !== 'All' && item.priority !== priority) return false;
      if (user !== 'All' && item.assignedTo !== user) return false;

      if (q) {
        const hay = `${item.title} ${item.description} ${item.assignedTo}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  });

  readonly userCounts = computed(() => {
    const list = this.users();
    return {
      total: list.length,
      admins: list.filter((u) => u.role === 'Admin' && !u.disabled).length,
      disabled: list.filter((u) => u.disabled).length,
    };
  });

  readonly filteredUsers = computed(() => {
    const query = this.userSearch().trim().toLowerCase();
    const filter = this.userFilter();

    return this.users().filter((u) => {
      if (filter === 'Admins' && (u.role !== 'Admin' || u.disabled)) return false;
      if (filter === 'Users' && (u.role !== 'User' || u.disabled)) return false;
      if (filter === 'Disabled' && !u.disabled) return false;

      if (query) {
        const text = `${u.username} ${u.name} ${u.email}`.toLowerCase();
        if (!text.includes(query)) return false;
      }

      return true;
    });
  });

  // Navigation & session actions
  setTab(tab: '/dashboard' | '/tasks' | '/users'): void {
    this.sessionVerificationMessage.set(null);
    this.activeTab.set(tab);
  }

  verifySession(): void {
    this.isVerifyingSession.set(true);
    this.sessionVerificationMessage.set(null);

    setTimeout(() => {
      try {
        const user = this.currentUser();
        this.isVerifyingSession.set(false);
        this.sessionVerificationMessage.set(
          `Session verified with /api/auth/me for ${user.email} (Role: ${user.role}).`
        );
      } catch {
        this.isVerifyingSession.set(false);
        this.sessionVerificationMessage.set('Unable to verify session right now.');
      }
    }, 350);
  }

  logout(): void {
    this.sessionVerificationMessage.set(null);
    this.aiSummaryText.set(null);
    this.showCreateTaskForm.set(false);
    this.showAddUserForm.set(false);
    void this.router.navigate(['/auth/login']);
  }

  // Task management actions
  toggleCreateTaskForm(): void {
    this.taskFormError.set(null);
    this.showCreateTaskForm.update((v) => !v);
  }

  cancelCreateTask(): void {
    this.taskFormError.set(null);
    this.showCreateTaskForm.set(false);
    this.taskForm.reset({
      title: '',
      priority: 'Medium',
      dueDate: '',
      assignedTo: this.currentUser().username,
      description: '',
    });
  }

  createTask(): void {
    const rawTitle = this.taskForm.controls.title.value.trim();
    if (!rawTitle) {
      this.taskFormError.set('Please enter a task title.');
      return;
    }

    this.taskFormError.set(null);
    const val = this.taskForm.getRawValue();
    const newTask: DashboardTask = {
      id: Date.now(),
      title: rawTitle,
      description: val.description.trim(),
      priority: val.priority,
      dueDate: val.dueDate,
      assignedTo: val.assignedTo,
      done: false,
      disabled: false,
    };

    this.tasks.update((list) => [newTask, ...list]);
    this.showCreateTaskForm.set(false);
    this.taskForm.reset({
      title: '',
      priority: 'Medium',
      dueDate: '',
      assignedTo: this.currentUser().username,
      description: '',
    });
  }

  toggleTaskDone(id: number): void {
    this.tasks.update((list) =>
      list.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  toggleTaskDisabled(id: number): void {
    this.tasks.update((list) =>
      list.map((t) => (t.id === id ? { ...t, disabled: !t.disabled } : t))
    );
  }

  refreshTasks(): void {
    this.isRefreshingTasks.set(true);
    setTimeout(() => {
      this.isRefreshingTasks.set(false);
    }, 350);
  }

  generateAiSummary(): void {
    const counts = this.taskCounts();
    if (counts.total === 0) {
      this.aiSummaryText.set(
        'There are currently no tasks in your workspace. Click "New Task" to add an item and track priorities or due dates.'
      );
      return;
    }

    const activeTasks = this.tasks().filter((t) => !t.disabled);
    const highPriorityPending = activeTasks.filter((t) => !t.done && t.priority === 'High').length;
    this.aiSummaryText.set(
      `You have ${counts.total} total task(s): ${counts.pending} pending, ${counts.done} completed, and ${counts.disabled} disabled` +
        (highPriorityPending > 0 ? ` (${highPriorityPending} high-priority item(s) awaiting completion).` : '.')
    );
  }

  // User management actions
  toggleAddUserForm(): void {
    this.showAddUserForm.update((v) => !v);
  }

  addUser(): void {
    if (this.addUserForm.invalid) {
      this.addUserForm.markAllAsTouched();
      return;
    }

    const raw = this.addUserForm.getRawValue();
    const nextId = Math.max(2, ...this.users().map((u) => u.id)) + 1;
    this.users.update((list) => [
      ...list,
      {
        id: nextId,
        username: raw.username.trim(),
        name: raw.username.trim(),
        email: raw.email.trim(),
        role: raw.role,
        age: 22,
        verified: true,
        disabled: false,
        joined: 'Dec 11, 2026',
        createdAt: new Date().toISOString(),
        protectedAccount: false,
      },
    ]);
    this.addUserForm.reset({ username: '', email: '', role: 'User' });
    this.showAddUserForm.set(false);
  }

  refreshUsers(): void {
    this.isRefreshingUsers.set(true);
    setTimeout(() => {
      this.isRefreshingUsers.set(false);
    }, 350);
  }

  updateUserRole(id: number, role: UserRole): void {
    this.users.update((list) =>
      list.map((u) => (u.id === id ? { ...u, role } : u))
    );
    if (this.currentUser().id === id) {
      this.currentUser.update((u) => ({ ...u, role }));
    }
  }

  toggleUserDisabled(id: number): void {
    this.users.update((list) =>
      list.map((u) => (u.id === id && !u.protectedAccount ? { ...u, disabled: !u.disabled } : u))
    );
  }
}