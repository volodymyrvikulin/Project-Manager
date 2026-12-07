import React, { useState } from 'react';
import EditTaskForm from '../EditTaskForm/EditTaskForm';
import styles from './Task.module.css';
import {
    FaStar,
    FaPencilAlt,
    FaTrash,
    FaLock,
    FaLockOpen,
    FaInfoCircle,
    FaCheck,
    FaSitemap,
    FaClock,
    FaCalendarAlt,
    FaUser,
    FaProjectDiagram,
    FaCalendarCheck,
    FaChartLine,
} from 'react-icons/fa';

const Task = (props) => {
    const { task, taskOptions, tasks, members } = props;
    const [showDetails, setShowDetails] = useState(false);
    const [modalTaskEditVisible, setModalTaskEditVisible] = useState(false);

    const getDeadlineInfo = (deadline) => {
        if (!deadline) return null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dl = new Date(deadline);
        const dlZero = new Date(dl);
        dlZero.setHours(0, 0, 0, 0);

        const diffTime = dlZero.getTime() - today.getTime();
        const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const formattedDate = dl.toLocaleDateString('uk-UA');

        if (daysLeft < 0) {
            return {
                formattedDate,
                badgeText: `Прострочено на ${Math.abs(daysLeft)} дн.`,
                type: 'danger',
            };
        }
        if (daysLeft === 0) {
            return {
                formattedDate,
                badgeText: 'Сьогодні дедлайн',
                type: 'warning',
            };
        }
        return {
            formattedDate,
            badgeText: `Залишилось ${daysLeft} дн.`,
            type: 'success',
        };
    };

    const toggleDetails = () => {
        setShowDetails(prev => !prev);
    };

    const handleEditTask = () => {
        props.editTask(task);
        setModalTaskEditVisible(true);
    };

    const assignedMember = task.assignedTo
        ? (members || []).find(member => member._id === task.assignedTo)
        : null;

    const hasPert = Boolean(task.pert);
    const hasPertRisk = hasPert && Number(task.pert.standardDeviation) > 0;
    const expectedDuration = hasPert && task.pert.expected !== undefined
        ? Number(task.pert.expected).toFixed(1)
        : Number(task.duration || 1).toFixed(1);
    const varianceValue = hasPert && task.pert.variance !== undefined
        ? Number(task.pert.variance).toFixed(2)
        : '0.00';
    const stdDevValue = hasPert && task.pert.standardDeviation !== undefined
        ? Number(task.pert.standardDeviation).toFixed(1)
        : '0.0';

    const deadlineInfo = getDeadlineInfo(task.deadline);
    const validDeps = Array.isArray(task.dependencies) ? task.dependencies : [];
    const dependencyTitles = validDeps
        .map(depId => (tasks || []).find(t => t._id === depId)?.title)
        .filter(Boolean);

    return (
        <div className={`${styles.task} ${task.priority ? styles.priorityTask : ''} ${!task.status ? styles.completedTask : ''}`}>
            <div className={styles.taskInfo}>
                <div className={styles.taskHeader}>
                    {props.canEditTasks && (
                        <button onClick={() => props.priorityTask(task)} className={styles.iconButton} aria-label={task.priority ? 'Звичайний' : 'Пріоритетний'}>
                            <FaStar className={task.priority ? styles.activeIcon : ''} />
                            <span className={styles.tooltip}>{task.priority ? 'Звичайний' : 'Пріоритетний'}</span>
                        </button>    
                    )} 
                    <div className={styles.taskTitleWrapper}>
                        <div className={styles.taskTitle}>
                            {props.number}. {task.title}
                        </div>
                        {!task.status && (
                            <span className={styles.completedLabel}>
                                <FaCheck className={styles.checkIcon} /> Виконано
                            </span>
                        )}
                    </div>
                </div>

                {showDetails && (
                    <div className={styles.taskDetails}>
                        {/* Опис задачі */}
                        {task.description && (
                            <div className={styles.detailsDescription}>
                                <span className={styles.detailsDescLabel}>Опис:</span>
                                <span>{task.description}</span>
                            </div>
                        )}

                        {/* Основні показники в єдиній сітці */}
                        <div className={styles.detailsGrid}>
                            {/* Базова тривалість */}
                            <div className={styles.detailItem}>
                                <FaClock className={styles.detailItemIcon} />
                                <span className={styles.detailLabel}>Базова тривалість:</span>
                                <span className={styles.detailValue}>{task.duration || 1} дн.</span>
                            </div>

                            {/* Дедлайн */}
                            <div className={styles.detailItem}>
                                <FaCalendarAlt className={styles.detailItemIcon} />
                                <span className={styles.detailLabel}>Дедлайн:</span>
                                {deadlineInfo ? (
                                    <>
                                        <span className={styles.detailValue}>{deadlineInfo.formattedDate}</span>
                                        <span className={`${styles.tagBadge} ${deadlineInfo.type === 'danger' ? styles.badgeDanger : (deadlineInfo.type === 'warning' ? styles.badgeWarning : styles.badgeSuccess)}`}>
                                            {deadlineInfo.badgeText}
                                        </span>
                                    </>
                                ) : (
                                    <span className={`${styles.tagBadge} ${styles.badgeNeutral}`}>Не вказано</span>
                                )}
                            </div>

                            {/* Виконавець */}
                            <div className={styles.detailItem}>
                                <FaUser className={styles.detailItemIcon} />
                                <span className={styles.detailLabel}>Виконавець:</span>
                                {assignedMember ? (
                                    <span className={`${styles.tagBadge} ${styles.badgeUser}`}>
                                        {assignedMember.fullName || assignedMember.email}
                                    </span>
                                ) : (
                                    <span className={`${styles.tagBadge} ${styles.badgeNeutral}`}>Не призначено</span>
                                )}
                            </div>

                            {/* Створено */}
                            <div className={styles.detailItem}>
                                <FaCalendarCheck className={styles.detailItemIcon} />
                                <span className={styles.detailLabel}>Створено:</span>
                                <span className={styles.detailValue}>
                                    {task.createdAt ? new Date(task.createdAt).toLocaleDateString('uk-UA') : '—'}
                                </span>
                            </div>
                        </div>

                        {/* Залежності */}
                        <div className={styles.detailItemFull}>
                            <div className={styles.detailItemHeader}>
                                <FaProjectDiagram className={styles.detailItemIcon} />
                                <span className={styles.detailLabel}>Попередні задачі (залежності):</span>
                            </div>
                            {dependencyTitles.length > 0 ? (
                                <div className={styles.dependenciesList}>
                                    {dependencyTitles.map((depTitle, idx) => (
                                        <span key={idx} className={styles.dependencyChip}>
                                            {depTitle}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <span className={`${styles.tagBadge} ${styles.badgeNeutral}`}>
                                    Немає (можна розпочинати одразу)
                                </span>
                            )}
                        </div>

                        {/* Блок прогнозу термінів за методом PERT */}
                        {hasPert && (
                            <div className={styles.pertCard}>
                                <div className={styles.pertCardHeader}>
                                    <FaChartLine className={styles.pertCardHeaderIcon} />
                                    <span>Оцінка термінів за методом PERT</span>
                                </div>

                                <div className={styles.pertMetricsRow}>
                                    <div className={styles.pertMetric}>
                                        <span className={styles.detailLabel}>Розрахунковий час виконання:</span>
                                        <span className={styles.pertMetricValue}>{expectedDuration} дн.</span>
                                        <span className={styles.pertMetricHint}>(реалістичний прогноз)</span>
                                    </div>

                                    {hasPertRisk && (
                                        <div className={styles.pertMetric}>
                                            <span className={styles.detailLabel}>Діапазон коливань (ризик):</span>
                                            <span className={styles.pertMetricValue}>±{stdDevValue} дн.</span>
                                            <span className={styles.pertMetricHint}>(дисперсія: {varianceValue})</span>
                                        </div>
                                    )}
                                </div>

                                {hasPertRisk ? (
                                    <div>
                                        <div className={styles.pertScenariosTitle}>
                                            Сценарії виконання задачі:
                                        </div>
                                        <div className={styles.pertScenariosGrid}>
                                            <div className={`${styles.pertScenarioItem} ${styles.scenarioOptimistic}`}>
                                                <span>Оптимістичний:</span>
                                                <span className={styles.pertScenarioDays}>{task.pert.optimistic} дн.</span>
                                                <span className={styles.pertScenarioSub}>за найкращих умов</span>
                                            </div>
                                            <div className={`${styles.pertScenarioItem} ${styles.scenarioMostLikely}`}>
                                                <span>Найімовірніший:</span>
                                                <span className={styles.pertScenarioDays}>{task.pert.mostLikely} дн.</span>
                                                <span className={styles.pertScenarioSub}>звичайний темп</span>
                                            </div>
                                            <div className={`${styles.pertScenarioItem} ${styles.scenarioPessimistic}`}>
                                                <span>Песимістичний:</span>
                                                <span className={styles.pertScenarioDays}>{task.pert.pessimistic} дн.</span>
                                                <span className={styles.pertScenarioSub}>з урахуванням ризиків</span>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={styles.pertNoRiskNotice}>
                                        Задачу заплановано з фіксованою тривалістю без оцінки ризиків (дисперсія: 0).
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className={styles.taskButtons}>
                <button onClick={toggleDetails} className={styles.iconButton} aria-label="Деталі">
                    <FaInfoCircle className={showDetails ? styles.activeDetailsIcon : ''} />
                    <span className={styles.tooltip}>Деталі</span>
                </button>
                {props.canEditTasks && (
                    <button onClick={handleEditTask} className={styles.iconButton} aria-label="Редагувати">
                        <FaPencilAlt />
                        <span className={styles.tooltip}>Редагувати</span>
                    </button>
                )}
                {props.canChangeStatus && (
                    <button onClick={() => props.statusTask(task)} className={styles.iconButton} aria-label={task.status ? 'Виконано' : 'Не виконано'}>
                        {task.status ? <FaLockOpen /> : <FaLock />}
                        <span className={styles.tooltip}>{task.status ? 'Виконано' : 'Не виконано'}</span>
                    </button>
                )}
                {props.canAddTasks && (
                    <button
                        onClick={() => props.onDecompose && props.onDecompose(task)}
                        className={styles.iconButton}
                        aria-label="Декомпозувати з ШІ"
                    >
                        <FaSitemap />
                        <span className={styles.tooltip}>Декомпозувати з ШІ</span>
                    </button>
                )}
                {props.canDeleteTasks && (
                    <button onClick={() => props.removeTask(task)} className={styles.iconButton} aria-label="Видалити">
                        <FaTrash />
                        <span className={styles.tooltip}>Видалити</span>
                    </button> 
                )}
            </div>
            <EditTaskForm
                visible={modalTaskEditVisible}
                setVisible={setModalTaskEditVisible}
                value={props.value}
                setValue={props.setValue}
                description={props.description}
                setDescription={props.setDescription}
                duration={props.duration}
                setDuration={props.setDuration}
                optimisticDuration={props.optimisticDuration}
                setOptimisticDuration={props.setOptimisticDuration}
                mostLikelyDuration={props.mostLikelyDuration}
                setMostLikelyDuration={props.setMostLikelyDuration}
                pessimisticDuration={props.pessimisticDuration}
                setPessimisticDuration={props.setPessimisticDuration}
                estimateRisk={props.estimateRisk}
                setEstimateRisk={props.setEstimateRisk}
                deadline={props.deadline}
                setDeadline={props.setDeadline}
                dependencies={props.dependencies}
                setDependencies={props.setDependencies}
                assignedTo={props.assignedTo}
                setAssignedTo={props.setAssignedTo}
                taskOptions={taskOptions || []}
                members={members || []}
                saveTask={() => props.saveTask(task)}
                setEdit={props.setEdit}
            />
        </div>
    );
};

export default Task;
