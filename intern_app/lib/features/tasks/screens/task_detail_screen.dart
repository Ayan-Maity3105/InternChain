import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_text_styles.dart';
import '../models/task.dart';
import '../providers/task_provider.dart';

class TaskDetailScreen extends ConsumerStatefulWidget {
  final int taskId;
  const TaskDetailScreen({super.key, required this.taskId});

  @override
  ConsumerState<TaskDetailScreen> createState() => _TaskDetailScreenState();
}

class _TaskDetailScreenState extends ConsumerState<TaskDetailScreen> {
  Task? _task;
  bool _loading = true;
  bool _updating = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final task = await ref.read(taskRepositoryProvider).fetchTaskDetail(widget.taskId);
      setState(() {
        _task = task;
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = 'Could not load task.';
        _loading = false;
      });
    }
  }

  Future<void> _advanceStatus(TaskStatus newStatus) async {
    setState(() => _updating = true);
    try {
      final updated = await ref.read(taskRepositoryProvider).updateTaskStatus(widget.taskId, newStatus);
      setState(() {
        _task = updated;
        _updating = false;
      });
      // Task list screen's data is now stale — invalidate so it refetches next time it's shown
      ref.invalidate(tasksListProvider);
    } catch (e) {
      setState(() => _updating = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Could not update task. Try again.')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.inkBlack,
      appBar: AppBar(title: const Text('Tasks')),
      body: SafeArea(
        child: _loading
            ? const Center(child: CircularProgressIndicator())
            : _error != null
            ? Center(child: Text(_error!, style: AppTextStyles.bodyMedium))
            : _buildDetail(_task!),
      ),
    );
  }

  Widget _buildDetail(Task task) {
    final dateFmt = DateFormat('dd MMM yyyy');

    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildStatusBadge(task.status),
          const SizedBox(height: 12),
          Text(task.title, style: AppTextStyles.h1),
          const SizedBox(height: 12),
          Text(task.description, style: AppTextStyles.bodyMedium),
          const SizedBox(height: 24),
          _detailRow('Assigned', dateFmt.format(task.assignedAt)),
          _detailRow('Due', dateFmt.format(task.dueDate), valueColor: AppColors.amberFlame),
          if (task.rating != null || (task.reviewNote != null && task.reviewNote!.isNotEmpty)) ...[
            const SizedBox(height: 20),
            _buildMentorFeedbackCard(task),
          ],
          const Spacer(),
          _buildActionButton(task.status),
        ],
      ),
    );
  }

  Widget _detailRow(String label, String value, {Color? valueColor}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTextStyles.bodyMedium),
          Text(
            value,
            style: AppTextStyles.bodyMedium.copyWith(
              fontWeight: FontWeight.w600,
              color: valueColor ?? AppColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildActionButton(TaskStatus status) {
    // Matches backend's state machine: PENDING -> IN_PROGRESS -> SUBMITTED (terminal for intern)
    switch (status) {
      case TaskStatus.pending:
        return SizedBox(
          width: double.infinity,
          child: ElevatedButton(
            onPressed: _updating ? null : () => _advanceStatus(TaskStatus.inProgress),
            child: _updating
                ? const SizedBox(
              height: 20, width: 20,
              child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
            )
                : const Text('Start task'),
          ),
        );

      case TaskStatus.inProgress:
        return Column(
          children: [
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(backgroundColor: AppColors.amberFlame),
                onPressed: _updating ? null : () => _advanceStatus(TaskStatus.submitted),
                child: _updating
                    ? const SizedBox(
                  height: 20, width: 20,
                  child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                )
                    : const Text('Submit task'),
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Once submitted you cannot edit until your company reviews it.',
              textAlign: TextAlign.center,
              style: AppTextStyles.bodySmall,
            ),
          ],
        );

      case TaskStatus.submitted:
        return Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.hourglass_top, color: AppColors.amberFlame, size: 18),
              const SizedBox(width: 8),
              Text('Awaiting review', style: AppTextStyles.bodyMedium),
            ],
          ),
        );

      case TaskStatus.completed:
        return Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.radioactiveGrass.withValues(alpha: 0.15),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.check_circle, color: AppColors.radioactiveGrass, size: 18),
              const SizedBox(width: 8),
              Text('Completed', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.radioactiveGrass)),
            ],
          ),
        );
    }
  }

  Widget _buildMentorFeedbackCard(Task task) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Text('MENTOR FEEDBACK', style: AppTextStyles.label),
          const SizedBox(height: 16),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: List.generate(5, (index) {
              final filled = index < (task.rating ?? 0);
              return Icon(
                filled ? Icons.star : Icons.star_border,
                color: filled ? AppColors.amberFlame : AppColors.textMuted,
                size: 20,
              );
            }),
          ),
          const SizedBox(height: 6),
          Text('${task.rating ?? 0} / 5', style: AppTextStyles.bodySmall),
          if (task.reviewNote != null && task.reviewNote!.isNotEmpty) ...[
            const SizedBox(height: 16),
            Text(
              task.reviewNote!,
              textAlign: TextAlign.center,
              style: AppTextStyles.bodyMedium,
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStatusBadge(TaskStatus status) {
    // Same helper as list screen — could extract to a shared widget if reused more
    late Color color;
    late String label;
    switch (status) {
      case TaskStatus.pending:
        color = AppColors.textMuted; label = 'PENDING'; break;
      case TaskStatus.inProgress:
        color = AppColors.blueBell; label = 'IN PROGRESS'; break;
      case TaskStatus.submitted:
        color = AppColors.amberFlame; label = 'SUBMITTED'; break;
      case TaskStatus.completed:
        color = AppColors.radioactiveGrass; label = 'COMPLETED'; break;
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