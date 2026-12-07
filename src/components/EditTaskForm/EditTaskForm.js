import React, { useEffect } from 'react';
import MyButton from '../ui/button/MyButton';
import MyInput from '../ui/input/MyInput';
import MyCheckboxList from '../ui/checkbox/MyCheckboxList';
import MySelect from '../ui/select/MySelect';
import MyModal from '../ui/modal/MyModal';
import styles from './EditTaskForm.module.css';

const EditTaskForm = ({
    visible,
    setVisible,
    value,
    setValue,
    description,
    setDescription,
    duration,
    setDuration,
    optimisticDuration,
    setOptimisticDuration,
    mostLikelyDuration,
    setMostLikelyDuration,
    pessimisticDuration,
    setPessimisticDuration,
    estimateRisk,
    setEstimateRisk,
    deadline,
    setDeadline,
    dependencies,
    setDependencies,
    taskOptions,
    members,
    saveTask,
    setEdit,
    assignedTo,
    setAssignedTo
}) => {
    useEffect(() => {
        if (!visible && typeof setEstimateRisk === 'function') {
            setEstimateRisk(false);
        }
    }, [visible, setEstimateRisk]);

    const handleSave = () => {
        if (typeof saveTask === 'function') saveTask();
        if (typeof setVisible === 'function') setVisible(false);
    };

    const handleCancel = () => {
        if (typeof setValue === 'function') setValue('');
        if (typeof setDescription === 'function') setDescription('');
        if (typeof setDuration === 'function') setDuration(1);
        if (typeof setOptimisticDuration === 'function') setOptimisticDuration(1);
        if (typeof setMostLikelyDuration === 'function') setMostLikelyDuration(1);
        if (typeof setPessimisticDuration === 'function') setPessimisticDuration(1);
        if (typeof setEstimateRisk === 'function') setEstimateRisk(false);
        if (typeof setDeadline === 'function') setDeadline('');
        if (typeof setDependencies === 'function') setDependencies([]);
        if (typeof setAssignedTo === 'function') setAssignedTo('');
        if (typeof setEdit === 'function') setEdit(null);
        if (typeof setVisible === 'function') setVisible(false);
    };

    const memberOptions = (members || []).map(member => ({
        value: member._id,
        name: member.fullName || member.email,
    }));

    return (
        <MyModal visible={visible} setVisible={setVisible}>
            <div className={styles.editForm}>
                <h3>Редагувати задачу</h3>
                <div className={styles.field}>
                    <label className={styles.fieldLabel} htmlFor="edit-task-title">Назва задачі</label>
                    <MyInput id="edit-task-title" value={value || ''} onChange={e => setValue && setValue(e.target.value)} type="text" placeholder="Введіть назву задачі" />
                </div>
                <div className={styles.field}>
                    <label className={styles.fieldLabel} htmlFor="edit-task-description">Опис задачі (опціонально)</label>
                    <textarea
                        id="edit-task-description"
                        className={styles.textarea}
                        value={description || ''}
                        onChange={e => setDescription && setDescription(e.target.value)}
                        placeholder="Введіть опис або деталі задачі"
                        rows="3"
                    />
                </div>
                <div className={styles.field}>
                    <label className={styles.fieldLabel} htmlFor="edit-task-duration">Базова тривалість (дні)</label>
                    <MyInput
                        id="edit-task-duration"
                        value={duration || 1}
                        onChange={e => {
                            const val = e.target.value;
                            if (setDuration) setDuration(val);
                            if (!estimateRisk) {
                                if (setOptimisticDuration) setOptimisticDuration(val);
                                if (setMostLikelyDuration) setMostLikelyDuration(val);
                                if (setPessimisticDuration) setPessimisticDuration(val);
                            }
                        }}
                        type="number"
                        placeholder="Вкажіть тривалість"
                        min="1"
                    />
                </div>
                <MyButton
                    type="button"
                    className={styles.riskButton}
                    onClick={() => {
                        if (typeof setEstimateRisk === 'function') {
                            setEstimateRisk(prev => {
                                const nextState = !prev;
                                if (nextState && Number(duration) > 0 && (!optimisticDuration || (Number(optimisticDuration) === 1 && Number(pessimisticDuration) === 1 && Number(duration) > 1))) {
                                    if (setOptimisticDuration) setOptimisticDuration(duration);
                                    if (setMostLikelyDuration) setMostLikelyDuration(duration);
                                    if (setPessimisticDuration) setPessimisticDuration(duration);
                                }
                                return nextState;
                            });
                        }
                    }}
                >
                    {estimateRisk ? 'Сховати оцінки ризику' : 'Оцінити ризики'}
                </MyButton>
                {estimateRisk && (
                    <>
                        <div className={styles.field}>
                            <label className={styles.fieldLabel}>Оптимістичний час (дні)</label>
                            <MyInput value={optimisticDuration || 1} onChange={e => setOptimisticDuration && setOptimisticDuration(e.target.value)} type="number" min="1" placeholder="За сприятливих умов" />
                        </div>
                        <div className={styles.field}>
                            <label className={styles.fieldLabel}>Найбільш імовірний час (дні)</label>
                            <MyInput value={mostLikelyDuration || 1} onChange={e => setMostLikelyDuration && setMostLikelyDuration(e.target.value)} type="number" min="1" placeholder="Звичайний сценарій" />
                        </div>
                        <div className={styles.field}>
                            <label className={styles.fieldLabel}>Песимістичний час (дні)</label>
                            <MyInput value={pessimisticDuration || 1} onChange={e => setPessimisticDuration && setPessimisticDuration(e.target.value)} type="number" min="1" placeholder="З урахуванням ризиків" />
                        </div>
                    </>
                )}
                <div className={styles.field}>
                    <label className={styles.fieldLabel} htmlFor="edit-task-deadline">Дедлайн (опціонально)</label>
                    <MyInput id="edit-task-deadline" value={deadline || ''} onChange={e => setDeadline && setDeadline(e.target.value)} type="date" aria-label="Дедлайн (опціонально)" />
                </div>
                <MyCheckboxList
                    value={dependencies || []}
                    onChange={setDependencies || (() => {})}
                    label="Залежності (опціонально)"
                    options={taskOptions || []}
                />
                <MySelect
                    value={assignedTo || ''}
                    onChange={setAssignedTo || (() => {})}
                    label="Виконавець (опціонально)"
                    options={memberOptions}
                    defaultOption="Оберіть виконавця"
                />
                <div className={styles.editButtons}>
                    <MyButton onClick={handleSave}>Зберегти</MyButton>
                    <MyButton onClick={handleCancel}>Скасувати</MyButton>
                </div>
            </div>
        </MyModal>
    );
};

export default EditTaskForm;
