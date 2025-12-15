import { useState } from "react";

function ModalFormContent({ mode, handleSubmit, user, task, onClose, isLoading }) {
    const [selTask, setSelTask] = useState(() => {
        if (mode === 'edit' && task) {
            return {
                id: task.id,
                title: task.title,
                status: task.status,
                due_date: getFormatDate(task.due_date),
            };
        }
        return {
            id: 0,
            title: "",
            status: "pending",
            due_date: "",
            userId: 0,
        };
    });
     

    const onSubmit = async (e) => {
        e.preventDefault();

        try {
            const taskData = {
               id: selTask.id, 
               title: selTask.title, 
               status: selTask.status, 
               due_date: selTask.due_date,
               user_id: user?.id
            }
        
            await handleSubmit(taskData);
            setSelTask({
                id: 0,
                title: "",
                status: "pending",
                due_date: "",
                userId: 0,
            })
        } catch (err) {
            console.error("error", err)
        }

        onClose();
    }

    return (
        <form onSubmit={onSubmit}>
            <div className="px-8">
                <label className="input  flex items-center my-3 gap-2">
                    <span className="label">Title</span> 
                    <input type="text" className="grow"  value={selTask.title} onChange={(e) => setSelTask((prev)=>({...prev, title: e.target.value}))}/>
                </label>
                <label className="select my-3">
                    <span className="label">Status</span>
                    <select value={selTask.status} onChange={(e) => setSelTask((prev)=>({...prev, status: e.target.value}))}>
                        <option value="pending" selected>Pending</option>
                        <option value="in_progress">In progress</option>
                        <option value="completed">Completed</option>
                    </select>
                </label>

                <label className="input   flex items-center my-3 gap-2">
                    <span className="label">Due date</span>  
                    <input type="date" className="input" value={selTask.due_date} onChange={(e) => setSelTask((prev)=>({...prev, due_date: e.target.value}))} />
                </label>
                
                <button disabled={isLoading} type="submit" className=" btn btn-success my-3">{mode === 'edit' ? 'Update task' : 'Save task'}</button>
            </div>
        </form>
    );
}

export default function ModalForm({ isOpen, onClose, mode, handleSubmit, user, task }) {  
    const key = task?.id || 'new';
    
    return (
        <dialog className="modal bg-black/40"  open={isOpen}>
            <div className="modal-box">                
                <button className="btn btn-sm btn-circle btn-ghost absolute right-6 top-6" onClick={onClose}>✕</button>
                <h3 className="px-8 font-bold text-lg py-4">{mode === 'edit' ? 'Edit Task' : 'Add Task'}</h3>
                
                <ModalFormContent 
                    key={key}
                    mode={mode}
                    task={task}
                    user={user}
                    handleSubmit={handleSubmit}
                    onClose={onClose}
                />
            </div>
        </dialog>
    );
}

function getFormatDate(mysqlDate) {
    const dateObj = new Date(mysqlDate);

    const year = dateObj.getFullYear();
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-indexed
    const day = dateObj.getDate().toString().padStart(2, '0');

    // A more concise way to get the YYYY-MM-DD format, considering timezones:
    return `${year}-${month}-${day}`; 
}