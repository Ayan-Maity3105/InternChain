import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intern_app/features/enrollment/providers/enrollment_selection_provider.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../models/task.dart';
import '../providers/task_provider.dart';
import 'task_detail_screen.dart';

class TasksScreen extends ConsumerWidget {
  const TasksScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final selected = ref.watch(selectedEnrollmentProvider);
    final tasksAsync = ref.watch(tasksListProvider);
    final selectedFilter = ref.watch(taskFilterProvider);

    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 20, 20, 12),
              child: Text('My tasks', style: AppTextStyles.h1),
            ),
            _buildFilterTabs(ref, selectedFilter),
            const SizedBox(height: 8),
            Expanded(
              child: tasksAsync.when(
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (err, stack) => Center(
                  child: Text('Could not load tasks.', style: AppTextStyles.bodyMedium),
                ),
                data: (tasks) {
                  final scopedTasks = tasks.where((t) => t.enrollmentId == selected?.enrollment.id).toList();
                  final filtered = _applyFilter(scopedTasks, selectedFilter);
                  if (filtered.isEmpty) {
                    return Center(
                      child: Text('No tasks here.', style: AppTextStyles.bodyMedium),
                    );
                  }
                  return RefreshIndicator(
                    onRefresh: () => ref.refresh(tasksListProvider.future),
                    child: ListView.separated(
                      padding: const EdgeInsets.all(20),
                      itemCount: filtered.length,
                      separatorBuilder: (_, __) => const SizedBox(height: 12),
                      itemBuilder: (context, index) => _buildTaskCard(context, filtered[index]),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Task> _applyFilter(List<Task> tasks, TaskFilter filter) {
    switch (filter) {
      case TaskFilter.all:
        return tasks;
      case TaskFilter.inProgress:
        return tasks.where((t) => t.status == TaskStatus.inProgress).toList();
      case TaskFilter.submitted:
        return tasks.where((t) => t.status == TaskStatus.submitted).toList();
      case TaskFilter.completed:
        return tasks.where((t) => t.status == TaskStatus.completed).toList();
    }
  }

  Widget _buildFilterTabs(WidgetRef ref, TaskFilter selected) {
    final tabs = {
      TaskFilter.all: 'All',
      TaskFilter.inProgress: 'In Progress',
      TaskFilter.submitted: 'Submitted',
      TaskFilter.completed: 'Complete',
    };

    return SizedBox(
      height: 40,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 20),
        children: tabs.entries.map((entry) {
          final isSelected = entry.key == selected;
          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: ChoiceChip(
              label: Text(entry.value),
              selected: isSelected,
              onSelected: (_) => ref.read(taskFilterProvider.notifier).state = entry.key,
              backgroundColor: AppColors.surface,
              selectedColor: AppColors.blueBell,
              labelStyle: AppTextStyles.bodySmall.copyWith(
                color: isSelected ? Colors.white : AppColors.textSecondary,
              ),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(20),
                side: BorderSide(color: isSelected ? AppColors.blueBell : AppColors.border),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }

  Widget _buildTaskCard(BuildContext context, Task task) {
    return InkWell(
      onTap: () {
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => TaskDetailScreen(taskId: task.id)),
        );
      },
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.border),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(task.title, style: AppTextStyles.bodyLarge.copyWith(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 4),
                  Text(
                    'Due ${DateFormat('dd MMM').format(task.dueDate)}',
                    style: AppTextStyles.bodySmall,
                  ),
                ],
              ),
            ),
            _buildStatusBadge(task.status),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusBadge(TaskStatus status) {
    late Color color;
    late String label;
    switch (status) {
      case TaskStatus.pending:
        color = AppColors.textMuted;
        label = 'PENDING';
        break;
      case TaskStatus.inProgress:
        color = AppColors.blueBell;
        label = 'IN PROGRESS';
        break;
      case TaskStatus.submitted:
        color = AppColors.amberFlame;
        label = 'SUBMITTED';
        break;
      case TaskStatus.completed:
        color = AppColors.radioactiveGrass;
        label = 'COMPLETED';
        break;
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(label, style: AppTextStyles.badge.copyWith(color: color)),
    );
  }
}