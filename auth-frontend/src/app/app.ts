import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type RoutePath = '/auth/login' | '/dashboard' | '/tasks' | '/users';
type UserRole = 'Admin' | 'User';
type TaskPriority = 'Low' | 'Medium' | 'High';
type TaskStatusFilter = 'All' | 'Pending' | 'Done';
type TaskStateFilter = 'All States' | 'Active Only' | 'Disabled Only';
type UserFilterPill = 'All' | 'Admins' | 'Users' | 'Disabled';

interface UserRecord {
  id: number;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  age: number;
  verified: boolean;
  disabled: boolean;
  joined: string;
  accountCreatedFull: string;
  protectedAccount?: boolean;
}

interface TaskItem {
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
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  template: `
    @if (currentRoute() === '/auth/login') {
      <!-- Login View (/auth/login) -->
      <main class="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 login-gradient">
        <section
          aria-label="Sign in"
          class="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-white/40 p-7 sm:p-9 transition-all"
        >
          <div class="mb-7">
            <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome Back
            </h1>
            <p class="mt-1.5 text-sm text-slate-500">
              Sign in to your account
            </p>
          </div>

          @if (authNotice()) {
            <div class="mb-5 rounded-lg bg-fuchsia-50 border border-fuchsia-200 px-3.5 py-2.5 text-xs sm:text-sm text-fuchsia-900 flex items-center justify-between gap-2">
              <span>{{ authNotice() }}</span>
              <button
                type="button"
                (click)="authNotice.set(null)"
                class="text-fuchsia-600 hover:text-fuchsia-900 font-medium cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          }

          <form [formGroup]="loginForm" (ngSubmit)="onLoginSubmit()" class="space-y-5" novalidate>
            <!-- Email Field -->
            <div>
              <label for="login-email" class="block text-sm font-medium text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                formControlName="email"
                placeholder="you@example.com"
                autocomplete="email"
                (blur)="emailTouched.set(true)"
                [class]="'w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ' + (showEmailError() ? 'border-red-600 focus:ring-red-200' : 'border-slate-300 focus:border-[#7E22CE] focus:ring-purple-100')"
              />
              @if (showEmailError()) {
                <p class="mt-1.5 text-xs font-medium text-red-700">
                  @if (loginForm.controls.email.hasError('required')) {
                    Email is required
                  } @else {
                    Please enter a valid email
                  }
                </p>
              }
            </div>

            <!-- Password Field -->
            <div>
              <label for="login-password" class="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                formControlName="password"
                placeholder="••••••••"
                autocomplete="current-password"
                (blur)="passwordTouched.set(true)"
                [class]="'w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition ' + (showPasswordError() ? 'border-red-600 focus:ring-red-200' : 'border-slate-300 focus:border-[#7E22CE] focus:ring-purple-100')"
              />
              @if (showPasswordError()) {
                <p class="mt-1.5 text-xs font-medium text-red-700">
                  @if (loginForm.controls.password.hasError('required')) {
                    Password is required
                  } @else {
                    Password must be at least 8 characters
                  }
                </p>
              }

              <div class="mt-2 flex justify-end">
                <button
                  type="button"
                  (click)="onForgotPassword()"
                  class="text-xs sm:text-sm font-medium text-[#881337] hover:text-[#6B21A8] transition cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <!-- Sign In Button -->
            <button
              type="submit"
              [disabled]="isSigningIn()"
              class="w-full rounded-lg brand-crimson-violet hover:opacity-95 active:opacity-90 disabled:opacity-70 text-white font-semibold text-sm py-2.5 px-4 shadow-md shadow-[#581C87]/30 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              @if (isSigningIn()) {
                <span class="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
                <span>Signing in...</span>
              } @else {
                <span>Sign In</span>
              }
            </button>
          </form>

          <p class="mt-6 text-center text-xs sm:text-sm text-slate-500">
            Don't have an account?
            <button
              type="button"
              (click)="onSignUpClick()"
              class="font-semibold text-[#881337] hover:text-[#6B21A8] ml-1 transition cursor-pointer"
            >
              Sign up
            </button>
          </p>
        </section>
      </main>
    } @else {
      <!-- Authenticated App Shell -->
      <div class="min-h-screen w-full bg-[#F8FAFC] text-[#0F172A] flex flex-col">
        <!-- Top Header Bar -->
        <header class="sticky top-0 z-20 bg-white border-b border-[#E2E8F0]">
          <div class="w-full px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <button
                type="button"
                (click)="navigateTo('/dashboard')"
                class="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] hover:text-[#881337] transition truncate cursor-pointer"
              >
                Angular 21 Auth Portal
              </button>
            </div>

            <div class="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <span class="hidden sm:inline-flex items-center rounded-full bg-[#FDF2F8] border border-[#E9D5FF] px-3 py-1 text-xs font-semibold text-[#6B21A8]">
                {{ sessionUser().username }} - {{ sessionUser().role }}
              </span>
              <button
                type="button"
                (click)="logout()"
                class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] active:bg-[#E2E8F0] text-[#475569] text-xs sm:text-sm font-medium px-3 py-1.5 transition cursor-pointer"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        <!-- Body Layout: Left Sidebar + Main Route Container -->
        <div class="flex-1 w-full flex flex-col md:flex-row">
          <!-- Left Navigation Sidebar -->
          <aside
            aria-label="Primary navigation"
            class="w-full md:w-60 lg:w-64 shrink-0 bg-white border-b md:border-b-0 md:border-r border-[#E2E8F0] p-3 sm:p-4"
          >
            <nav class="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible">
              <button
                type="button"
                (click)="navigateTo('/dashboard')"
                [class]="'w-full md:justify-start justify-center px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 whitespace-nowrap transition cursor-pointer ' + (currentRoute() === '/dashboard' ? 'bg-gradient-to-r from-[#881337]/10 to-[#6B21A8]/15 text-[#6B21A8] border border-[#E9D5FF] font-semibold' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]')"
              >
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                (click)="navigateTo('/tasks')"
                [class]="'w-full md:justify-start justify-center px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 whitespace-nowrap transition cursor-pointer ' + (currentRoute() === '/tasks' ? 'bg-gradient-to-r from-[#881337]/10 to-[#6B21A8]/15 text-[#6B21A8] border border-[#E9D5FF] font-semibold' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]')"
              >
                <span>Tasks</span>
              </button>
              <button
                type="button"
                (click)="navigateTo('/users')"
                [class]="'w-full md:justify-start justify-center px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 whitespace-nowrap transition cursor-pointer ' + (currentRoute() === '/users' ? 'bg-gradient-to-r from-[#881337]/10 to-[#6B21A8]/15 text-[#6B21A8] border border-[#E9D5FF] font-semibold' : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]')"
              >
                <span>User Management</span>
              </button>
            </nav>
          </aside>

          <!-- Main Route Container -->
          <main class="flex-1 min-w-0 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
            @switch (currentRoute()) {
              @case ('/tasks') {
                <div>
                  <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                    Task Management
                  </h1>
                </div>

                <section class="bg-white rounded-xl border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-5">
                  <!-- Header Row with Counts & Action Buttons -->
                  <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <h2 class="text-lg sm:text-xl font-bold text-[#0F172A]">
                        All Tasks
                      </h2>
                      <p class="mt-1 text-xs sm:text-sm text-[#64748B]">
                        {{ taskCounts().total }} total · {{ taskCounts().pending }} Pending · {{ taskCounts().done }} Done · {{ taskCounts().disabled }} Disabled
                      </p>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        (click)="toggleCreateTaskForm()"
                        class="rounded-lg brand-crimson-violet hover:opacity-95 active:opacity-90 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 shadow-xs transition cursor-pointer"
                      >
                        New Task
                      </button>
                      <button
                        type="button"
                        (click)="generateAiSummary()"
                        class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs sm:text-sm font-medium px-3.5 py-2 transition cursor-pointer"
                      >
                        Summarize with AI
                      </button>
                      <button
                        type="button"
                        (click)="refreshTasks()"
                        [disabled]="isRefreshingTasks()"
                        class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs sm:text-sm font-medium px-3.5 py-2 inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        @if (isRefreshingTasks()) {
                          <span class="inline-block h-3.5 w-3.5 rounded-full border-2 border-[#94A3B8] border-t-[#7E22CE] animate-spin"></span>
                          <span>Refreshing...</span>
                        } @else {
                          <span>Refresh</span>
                        }
                      </button>
                    </div>
                  </div>

                  <!-- AI Summary Panel -->
                  @if (aiSummaryText()) {
                    <div class="rounded-xl bg-[#FDF2F8] border border-[#E9D5FF] p-4 text-xs sm:text-sm text-[#0F172A] flex items-start justify-between gap-3">
                      <div class="space-y-1">
                        <p class="font-semibold text-[#6B21A8]">AI Task Summary</p>
                        <p class="leading-relaxed text-[#475569]">{{ aiSummaryText() }}</p>
                      </div>
                      <button
                        type="button"
                        (click)="aiSummaryText.set(null)"
                        class="text-xs font-semibold text-[#6B21A8] hover:text-[#4C1D95] shrink-0 cursor-pointer"
                      >
                        Hide
                      </button>
                    </div>
                  }

                  <!-- Create New Task Expandable Form -->
                  @if (showCreateTaskForm()) {
                    <form
                      [formGroup]="taskForm"
                      (ngSubmit)="createTask()"
                      class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-6 space-y-4"
                    >
                      <h3 class="text-base font-bold text-[#0F172A]">
                        Create New Task
                      </h3>

                      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div class="sm:col-span-2 lg:col-span-1">
                          <label for="task-title" class="block text-xs font-semibold text-[#475569] mb-1">
                            Title
                          </label>
                          <input
                            id="task-title"
                            type="text"
                            formControlName="title"
                            placeholder="Complete Module 11 lab"
                            class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#7E22CE] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label for="task-priority" class="block text-xs font-semibold text-[#475569] mb-1">
                            Priority
                          </label>
                          <select
                            id="task-priority"
                            formControlName="priority"
                            class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#7E22CE] focus:outline-none"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>

                        <div>
                          <label for="task-due-date" class="block text-xs font-semibold text-[#475569] mb-1">
                            Due Date (optional)
                          </label>
                          <input
                            id="task-due-date"
                            type="date"
                            formControlName="dueDate"
                            class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#7E22CE] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label for="task-assignee" class="block text-xs font-semibold text-[#475569] mb-1">
                            Assign To
                          </label>
                          <select
                            id="task-assignee"
                            formControlName="assignedTo"
                            class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#7E22CE] focus:outline-none"
                          >
                            @for (user of users(); track user.id) {
                              <option [value]="user.username">{{ user.username }} ({{ user.role }})</option>
                            }
                          </select>
                        </div>
                      </div>

                      <div>
                        <label for="task-description" class="block text-xs font-semibold text-[#475569] mb-1">
                          Description (optional)
                        </label>
                        <textarea
                          id="task-description"
                          rows="3"
                          formControlName="description"
                          placeholder="Add task details..."
                          class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#7E22CE] focus:outline-none"
                        ></textarea>
                      </div>

                      @if (taskFormError()) {
                        <p class="text-xs font-medium text-red-700">{{ taskFormError() }}</p>
                      }

                      <div class="flex items-center gap-2.5">
                        <button
                          type="submit"
                          class="rounded-lg brand-crimson-violet hover:opacity-95 text-white text-xs sm:text-sm font-semibold px-4 py-2 transition cursor-pointer"
                        >
                          Create Task
                        </button>
                        <button
                          type="button"
                          (click)="cancelCreateTask()"
                          class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#475569] text-xs sm:text-sm font-medium px-4 py-2 transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  }

                  <!-- Filter Bar -->
                  <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pt-1">
                    <div class="w-full lg:w-64">
                      <input
                        type="text"
                        [value]="taskSearch()"
                        (input)="taskSearch.set($any($event.target).value)"
                        placeholder="Search tasks..."
                        aria-label="Search tasks"
                        class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                      <!-- Quick Status Pills -->
                      <div class="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-0.5">
                        @for (pill of statusPills; track pill) {
                          <button
                            type="button"
                            (click)="taskStatusFilter.set(pill)"
                            [class]="'px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ' + (taskStatusFilter() === pill ? 'bg-white text-[#6B21A8] shadow-2xs font-semibold' : 'text-[#475569] hover:text-[#0F172A]')"
                          >
                            {{ pill }}
                          </button>
                        }
                      </div>

                      <!-- Priority Dropdown -->
                      <select
                        aria-label="Filter by priority"
                        [value]="taskPriorityFilter()"
                        (change)="taskPriorityFilter.set($any($event.target).value)"
                        class="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs sm:text-sm text-[#475569] focus:border-[#7E22CE] focus:outline-none cursor-pointer"
                      >
                        <option value="All">All Priorities</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>

                      <!-- User Dropdown -->
                      <select
                        aria-label="Filter by user"
                        [value]="taskUserFilter()"
                        (change)="taskUserFilter.set($any($event.target).value)"
                        class="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs sm:text-sm text-[#475569] focus:border-[#7E22CE] focus:outline-none cursor-pointer"
                      >
                        <option value="All">All Users</option>
                        @for (user of users(); track user.id) {
                          <option [value]="user.username">{{ user.username }}</option>
                        }
                      </select>

                      <!-- State Dropdown -->
                      <select
                        aria-label="Filter by state"
                        [value]="taskStateFilter()"
                        (change)="taskStateFilter.set($any($event.target).value)"
                        class="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs sm:text-sm text-[#475569] focus:border-[#7E22CE] focus:outline-none cursor-pointer"
                      >
                        <option value="All States">All States</option>
                        <option value="Active Only">Active Only</option>
                        <option value="Disabled Only">Disabled Only</option>
                      </select>
                    </div>
                  </div>

                  <!-- Tasks List or Loading / Empty State -->
                  @if (isRefreshingTasks()) {
                    <div class="py-12 flex flex-col items-center justify-center gap-3 text-sm text-[#64748B]">
                      <span class="inline-block h-7 w-7 rounded-full border-3 border-[#E2E8F0] border-t-[#7E22CE] animate-spin"></span>
                      <span>Loading tasks...</span>
                    </div>
                  } @else if (filteredTasks().length === 0) {
                    <div class="py-12 text-center text-sm text-[#64748B]">
                      No tasks found. Create a new task to get started.
                    </div>
                  } @else {
                    <div class="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden">
                      @for (task of filteredTasks(); track task.id) {
                        <div class="p-4 bg-white hover:bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition">
                          <div class="flex items-start gap-3 min-w-0">
                            <input
                              type="checkbox"
                              [checked]="task.done"
                              (change)="toggleTaskDone(task.id)"
                              [aria-label]="'Mark ' + task.title + ' as done'"
                              class="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#6B21A8] focus:ring-[#7E22CE] cursor-pointer"
                            />
                            <div class="min-w-0">
                              <p [class]="'text-sm font-semibold truncate ' + (task.done ? 'line-through text-[#64748B]' : 'text-[#0F172A]')">
                                {{ task.title }}
                              </p>
                              @if (task.description) {
                                <p class="mt-0.5 text-xs text-[#64748B] break-words">
                                  {{ task.description }}
                                </p>
                              }
                              <div class="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                                <span [class]="'inline-flex items-center rounded-full px-2 py-0.5 font-semibold ' + (task.priority === 'High' ? 'bg-red-100 text-red-800' : task.priority === 'Medium' ? 'bg-purple-100 text-purple-800' : 'bg-[#F1F5F9] text-[#475569]')">
                                  {{ task.priority }}
                                </span>
                                <span>Assigned: <strong class="font-medium text-[#475569]">{{ task.assignedTo }}</strong></span>
                                @if (task.dueDate) {
                                  <span>Due: <strong class="font-medium text-[#475569]">{{ task.dueDate }}</strong></span>
                                }
                              </div>
                            </div>
                          </div>

                          <div class="flex items-center gap-2 self-end sm:self-center shrink-0">
                            <span [class]="'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ' + (task.done ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-purple-100 text-[#6B21A8]')">
                              {{ task.done ? 'Done' : 'Pending' }}
                            </span>
                            <button
                              type="button"
                              (click)="toggleTaskDisabled(task.id)"
                              class="rounded-md border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] transition cursor-pointer"
                            >
                              {{ task.disabled ? 'Enable' : 'Disable' }}
                            </button>
                          </div>
                        </div>
                      }
                    </div>
                  }
                </section>
              }
              @case ('/users') {
                <div>
                  <h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                    User Management
                  </h1>
                </div>

                <section class="bg-white rounded-xl border border-[#E2E8F0] shadow-xs p-5 sm:p-7 space-y-5">
                  <!-- Card Header -->
                  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 class="text-lg sm:text-xl font-bold text-[#0F172A]">
                        Directory &amp; Role Controls
                      </h2>
                      <p class="mt-1 text-xs sm:text-sm text-[#64748B]">
                        {{ userCounts().total }} total · {{ userCounts().admins }} Admin · {{ userCounts().disabled }} Disabled
                      </p>
                    </div>

                    <div class="flex items-center gap-2">
                      <button
                        type="button"
                        (click)="toggleAddUserForm()"
                        class="rounded-lg brand-crimson-violet hover:opacity-95 active:opacity-90 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 shadow-xs transition cursor-pointer"
                      >
                        Add User
                      </button>
                      <button
                        type="button"
                        (click)="refreshUsers()"
                        [disabled]="isRefreshingUsers()"
                        class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs sm:text-sm font-medium px-3.5 py-2 inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        @if (isRefreshingUsers()) {
                          <span class="inline-block h-3.5 w-3.5 rounded-full border-2 border-[#94A3B8] border-t-[#7E22CE] animate-spin"></span>
                          <span>Refreshing...</span>
                        } @else {
                          <span>Refresh List</span>
                        }
                      </button>
                    </div>
                  </div>

                  <!-- Optional Inline Add User Panel -->
                  @if (showAddUserForm()) {
                    <form
                      [formGroup]="addUserForm"
                      (ngSubmit)="addUser()"
                      class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                    >
                      <div>
                        <label for="new-user-name" class="block text-xs font-semibold text-[#475569] mb-1">
                          Username
                        </label>
                        <input
                          id="new-user-name"
                          type="text"
                          formControlName="username"
                          placeholder="alex"
                          class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label for="new-user-email" class="block text-xs font-semibold text-[#475569] mb-1">
                          Email
                        </label>
                        <input
                          id="new-user-email"
                          type="email"
                          formControlName="email"
                          placeholder="alex@example.com"
                          class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A]"
                        />
                      </div>
                      <div>
                        <label for="new-user-role" class="block text-xs font-semibold text-[#475569] mb-1">
                          Role
                        </label>
                        <select
                          id="new-user-role"
                          formControlName="role"
                          class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm text-[#0F172A]"
                        >
                          <option value="User">User</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>
                      <div class="flex items-center gap-2">
                        <button
                          type="submit"
                          class="rounded-lg brand-crimson-violet hover:opacity-95 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 cursor-pointer"
                        >
                          Save User
                        </button>
                        <button
                          type="button"
                          (click)="showAddUserForm.set(false)"
                          class="rounded-lg border border-[#CBD5E1] bg-white text-[#475569] text-xs sm:text-sm font-medium px-3 py-2 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  }

                  <!-- Search & Filter Pills -->
                  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div class="w-full sm:w-64">
                      <input
                        type="text"
                        [value]="userSearch()"
                        (input)="userSearch.set($any($event.target).value)"
                        placeholder="Search by name or email..."
                        aria-label="Search by name or email"
                        class="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#7E22CE] focus:outline-none"
                      />
                    </div>

                    <div class="inline-flex flex-wrap rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-0.5 self-start sm:self-auto">
                      @for (pill of userFilterPills; track pill) {
                        <button
                          type="button"
                          (click)="userFilter.set(pill)"
                          [class]="'px-3 py-1 rounded-md text-xs font-medium transition cursor-pointer ' + (userFilter() === pill ? 'bg-white text-[#6B21A8] shadow-2xs font-semibold' : 'text-[#475569] hover:text-[#0F172A]')"
                        >
                          {{ pill }}
                        </button>
                      }
                    </div>
                  </div>

                  <!-- Users Table -->
                  @if (filteredUsers().length === 0) {
                    <div class="py-12 text-center text-sm text-[#64748B]">
                      No users match your current filter.
                    </div>
                  } @else {
                    <div class="overflow-x-auto border border-[#E2E8F0] rounded-xl">
                      <table class="min-w-full divide-y divide-[#E2E8F0] text-left text-sm">
                        <thead class="bg-[#F1F5F9] text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                          <tr>
                            <th class="px-4 py-3">ID</th>
                            <th class="px-4 py-3">User</th>
                            <th class="px-4 py-3">Status</th>
                            <th class="px-4 py-3">Role</th>
                            <th class="px-4 py-3">Joined</th>
                            <th class="px-4 py-3">Action</th>
                          </tr>
                        </thead>
                        <tbody class="divide-y divide-[#E2E8F0] bg-white">
                          @for (user of filteredUsers(); track user.id) {
                            <tr class="hover:bg-[#F8FAFC] transition">
                              <td class="px-4 py-3.5 text-[#64748B] font-medium whitespace-nowrap">
                                #{{ user.id }}
                              </td>
                              <td class="px-4 py-3.5 whitespace-nowrap">
                                <div class="font-semibold text-[#0F172A]">
                                  {{ user.username }}
                                  @if (user.email === sessionUser().email) {
                                    <span class="font-normal text-[#64748B]">(You)</span>
                                  }
                                </div>
                                <div class="text-xs text-[#64748B]">{{ user.email }}</div>
                              </td>
                              <td class="px-4 py-3.5 whitespace-nowrap">
                                <div class="inline-flex items-center gap-1.5 text-xs font-medium">
                                  @if (user.verified) {
                                    <span class="inline-flex items-center rounded-full bg-purple-100 text-[#6B21A8] px-2 py-0.5 font-semibold">Verified</span>
                                  }
                                  <span [class]="user.disabled ? 'inline-flex items-center rounded-full bg-red-100 text-red-800 px-2 py-0.5 font-semibold' : 'inline-flex items-center rounded-full bg-[#ECFDF5] text-[#059669] px-2 py-0.5 font-semibold'">
                                    {{ user.disabled ? 'Disabled' : 'Active' }}
                                  </span>
                                </div>
                              </td>
                              <td class="px-4 py-3.5 whitespace-nowrap">
                                <select
                                  aria-label="User role"
                                  [value]="user.role"
                                  (change)="updateUserRole(user.id, $any($event.target).value)"
                                  class="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] focus:border-[#7E22CE] focus:outline-none cursor-pointer"
                                >
                                  <option value="Admin">Admin</option>
                                  <option value="User">User</option>
                                </select>
                              </td>
                              <td class="px-4 py-3.5 text-[#475569] text-xs sm:text-sm whitespace-nowrap">
                                {{ user.joined }}
                              </td>
                              <td class="px-4 py-3.5 whitespace-nowrap text-xs">
                                @if (user.protectedAccount) {
                                  <span class="text-[#64748B] font-medium">Protected</span>
                                } @else {
                                  <button
                                    type="button"
                                    (click)="toggleUserDisabled(user.id)"
                                    class="text-[#881337] hover:text-[#6B21A8] font-semibold cursor-pointer"
                                  >
                                    {{ user.disabled ? 'Enable' : 'Disable' }}
                                  </button>
                                }
                              </td>
                            </tr>
                          }
                        </tbody>
                      </table>
                    </div>
                  }
                </section>
              }
              @default {
                <section class="bg-white rounded-xl border border-[#E2E8F0] shadow-xs p-5 sm:p-7">
                  <h2 class="text-lg sm:text-xl font-bold text-[#0F172A]">
                    Welcome to Your Dashboard
                  </h2>
                  <p class="mt-1 text-xs sm:text-sm text-[#64748B]">
                    Dashboard overview of your account details.
                  </p>

                  <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Name</p>
                      <p class="mt-1.5 text-base font-bold text-[#0F172A] truncate">{{ sessionUser().name }}</p>
                    </div>

                    <div class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Email</p>
                      <p class="mt-1.5 text-base font-bold text-[#0F172A] truncate">{{ sessionUser().email }}</p>
                    </div>

                    <div class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                      <p class="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Age</p>
                      <p class="mt-1.5 text-base font-bold text-[#0F172A]">{{ sessionUser().age }}</p>
                    </div>

                    <div class="rounded-xl border border-[#E2E8F0] bg-[#FDF2F8] p-4">
                      <p class="text-xs font-semibold uppercase tracking-wider text-[#881337]">Role</p>
                      <p class="mt-1.5 text-base font-bold text-[#6B21A8]">{{ sessionUser().role }}</p>
                    </div>
                  </div>

                  <div class="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      (click)="navigateTo('/tasks')"
                      class="rounded-lg brand-crimson-violet hover:opacity-95 active:opacity-90 text-white text-xs sm:text-sm font-semibold px-4 py-2 shadow-xs transition cursor-pointer"
                    >
                      Open Tasks
                    </button>
                    <button
                      type="button"
                      (click)="verifySession()"
                      [disabled]="isVerifyingSession()"
                      class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs sm:text-sm font-medium px-4 py-2 inline-flex items-center gap-2 transition cursor-pointer"
                    >
                      @if (isVerifyingSession()) {
                        <span class="inline-block h-3.5 w-3.5 rounded-full border-2 border-[#94A3B8] border-t-[#7E22CE] animate-spin"></span>
                        <span>Verifying...</span>
                      } @else {
                        <span>Verify Session (/api/auth/me)</span>
                      }
                    </button>
                    <button
                      type="button"
                      (click)="navigateTo('/users')"
                      class="rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs sm:text-sm font-medium px-4 py-2 transition cursor-pointer"
                    >
                      Manage Users
                    </button>
                  </div>

                  @if (sessionVerificationMessage()) {
                    <div class="mt-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-2.5 text-xs sm:text-sm text-[#059669] flex items-center justify-between gap-2">
                      <span>✓ {{ sessionVerificationMessage() }}</span>
                      <button
                        type="button"
                        (click)="sessionVerificationMessage.set(null)"
                        class="text-[#059669] hover:text-[#047857] font-semibold cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  }
                </section>

                <!-- Authentication Status Checklist Card -->
                <section class="bg-white rounded-xl border border-[#E2E8F0] shadow-xs p-5 sm:p-7">
                  <h2 class="text-lg sm:text-xl font-bold text-[#0F172A] mb-4">
                    Your Authentication Status
                  </h2>
                  <ul class="space-y-2.5 text-sm text-[#475569]">
                    <li class="flex items-center gap-2.5">
                      <span class="text-[#059669] font-bold">✓</span>
                      <span>JWT Token stored in reactive Signal memory</span>
                    </li>
                    <li class="flex items-center gap-2.5">
                      <span class="text-[#059669] font-bold">✓</span>
                      <span>Email verified</span>
                    </li>
                    <li class="flex items-center gap-2.5">
                      <span class="text-[#059669] font-bold">✓</span>
                      <span>Protected routes enforced by Auth &amp; Admin Guards</span>
                    </li>
                    <li class="flex items-center gap-2.5">
                      <span class="text-[#059669] font-bold">✓</span>
                      <span>Automatic Bearer token attachment via Interceptor</span>
                    </li>
                  </ul>
                </section>
              }
            }
          </main>
        </div>
      </div>
    }
  `,
  styles: `
    .login-gradient {
      background: linear-gradient(135deg, #450A0A 0%, #881337 48%, #581C87 100%);
    }
    .brand-crimson-violet {
      background: linear-gradient(135deg, #881337 0%, #6B21A8 100%);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly fb = new FormBuilder();

  // Reactive JWT token & route state in signal memory
  readonly jwtToken = signal<string | null>(null);
  readonly currentRoute = signal<RoutePath>('/auth/login');

  // Login form state
  readonly isSigningIn = signal(false);
  readonly emailTouched = signal(false);
  readonly passwordTouched = signal(false);
  readonly authNotice = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  // Session user profile
  readonly sessionUser = signal<UserRecord>({
    id: 2,
    name: 'emerich',
    username: 'emerich',
    email: 'emerich@example.com',
    role: 'Admin',
    age: 21,
    verified: true,
    disabled: false,
    joined: 'Dec 11, 2026',
    accountCreatedFull: 'Dec 11, 2026, 9:48:25 AM',
    protectedAccount: true,
  });

  // Dashboard session verification state
  readonly isVerifyingSession = signal(false);
  readonly sessionVerificationMessage = signal<string | null>(null);

  // Tasks state (starts empty to match initial 0 total view)
  readonly tasks = signal<TaskItem[]>([]);
  readonly showCreateTaskForm = signal(false);
  readonly taskFormError = signal<string | null>(null);
  readonly isRefreshingTasks = signal(false);
  readonly aiSummaryText = signal<string | null>(null);

  readonly taskSearch = signal('');
  readonly taskStatusFilter = signal<TaskStatusFilter>('All');
  readonly taskPriorityFilter = signal<'All' | TaskPriority>('All');
  readonly taskUserFilter = signal<string>('All');
  readonly taskStateFilter = signal<TaskStateFilter>('All States');

  readonly statusPills: TaskStatusFilter[] = ['All', 'Pending', 'Done'];

  readonly taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required]],
    priority: ['Medium' as TaskPriority, [Validators.required]],
    dueDate: [''],
    assignedTo: ['emerich', [Validators.required]],
    description: [''],
  });

  // User management state
  readonly users = signal<UserRecord[]>([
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
      accountCreatedFull: 'Dec 11, 2026, 9:48:25 AM',
      protectedAccount: true,
    },
  ]);

  readonly userSearch = signal('');
  readonly userFilter = signal<UserFilterPill>('All');
  readonly userFilterPills: UserFilterPill[] = ['All', 'Admins', 'Users', 'Disabled'];
  readonly isRefreshingUsers = signal(false);
  readonly showAddUserForm = signal(false);

  readonly addUserForm = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    role: ['User' as UserRole, [Validators.required]],
  });

  // Computed validation & derived view state
  readonly showEmailError = computed(() => {
    const ctrl = this.loginForm.controls.email;
    return (ctrl.touched || this.emailTouched() || this.loginForm.dirty) && ctrl.invalid;
  });

  readonly showPasswordError = computed(() => {
    const ctrl = this.loginForm.controls.password;
    return (ctrl.touched || this.passwordTouched()) && ctrl.invalid;
  });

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
    const q = this.userSearch().trim().toLowerCase();
    const filter = this.userFilter();

    return this.users().filter((u) => {
      if (filter === 'Admins' && (u.role !== 'Admin' || u.disabled)) return false;
      if (filter === 'Users' && (u.role !== 'User' || u.disabled)) return false;
      if (filter === 'Disabled' && !u.disabled) return false;

      if (q) {
        const hay = `${u.username} ${u.name} ${u.email}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  });

  onLoginSubmit(): void {
    this.emailTouched.set(true);
    this.passwordTouched.set(true);
    this.loginForm.markAllAsTouched();

    if (this.loginForm.invalid) {
      return;
    }

    const emailValue = this.loginForm.controls.email.value.trim();
    const derivedUsername = emailValue.includes('@')
      ? emailValue.split('@')[0] || 'emerich'
      : 'emerich';

    this.isSigningIn.set(true);
    this.authNotice.set(null);

    setTimeout(() => {
      try {
        this.jwtToken.set('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.angular21.session');
        this.sessionUser.update((prev) => ({
          ...prev,
          username: derivedUsername,
          name: derivedUsername,
          email: emailValue,
        }));
        this.users.update((list) =>
          list.map((u) =>
            u.id === 2
              ? { ...u, username: derivedUsername, name: derivedUsername, email: emailValue }
              : u
          )
        );
        this.taskForm.patchValue({ assignedTo: derivedUsername });
        this.isSigningIn.set(false);
        this.currentRoute.set('/dashboard');
      } catch {
        this.isSigningIn.set(false);
        this.authNotice.set('Unable to sign in. Please try again.');
      }
    }, 350);
  }

  onForgotPassword(): void {
    const email = this.loginForm.controls.email.value.trim();
    this.authNotice.set(
      email
        ? `Password reset instructions sent to ${email}.`
        : 'Enter your email above to receive password reset instructions.'
    );
  }

  onSignUpClick(): void {
    this.authNotice.set('Self-service registration is disabled in this demo. Sign in with your account credentials.');
  }

  navigateTo(route: RoutePath): void {
    if (!this.jwtToken() && route !== '/auth/login') {
      this.currentRoute.set('/auth/login');
      return;
    }
    this.sessionVerificationMessage.set(null);
    this.currentRoute.set(route);
  }

  verifySession(): void {
    this.isVerifyingSession.set(true);
    this.sessionVerificationMessage.set(null);
    setTimeout(() => {
      this.isVerifyingSession.set(false);
      this.sessionVerificationMessage.set(
        `Session verified with /api/auth/me for ${this.sessionUser().email} (Role: ${this.sessionUser().role}).`
      );
    }, 400);
  }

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
      assignedTo: this.sessionUser().username,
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
    const newTask: TaskItem = {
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
      assignedTo: this.sessionUser().username,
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
        'There are currently no tasks in your workspace. Click "New Task" to add an item such as "Complete Module 11 lab" and track priorities or due dates.'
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

  toggleAddUserForm(): void {
    this.showAddUserForm.update((v) => !v);
  }

  addUser(): void {
    if (this.addUserForm.invalid) return;
    const val = this.addUserForm.getRawValue();
    const nextId = Math.max(2, ...this.users().map((u) => u.id)) + 1;
    const created: UserRecord = {
      id: nextId,
      name: val.username.trim(),
      username: val.username.trim(),
      email: val.email.trim(),
      role: val.role,
      age: 22,
      verified: true,
      disabled: false,
      joined: 'Dec 11, 2026',
      accountCreatedFull: 'Dec 11, 2026, 9:48:25 AM',
    };

    this.users.update((list) => [...list, created]);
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
    if (this.sessionUser().id === id) {
      this.sessionUser.update((u) => ({ ...u, role }));
    }
  }

  toggleUserDisabled(id: number): void {
    this.users.update((list) =>
      list.map((u) => (u.id === id && !u.protectedAccount ? { ...u, disabled: !u.disabled } : u))
    );
  }

  logout(): void {
    this.jwtToken.set(null);
    this.sessionVerificationMessage.set(null);
    this.aiSummaryText.set(null);
    this.showCreateTaskForm.set(false);
    this.loginForm.reset({ email: '', password: '' });
    this.emailTouched.set(false);
    this.passwordTouched.set(false);
    this.currentRoute.set('/auth/login');
  }
}