
export default function TableList({handleOpen, data, handleDelete, pagination, currentPage, onPageChange, perPage, onPerPageChange, titleFilter, onTitleFilterChange, statusFilter, onStatusFilterChange, isSearching}) {
    const totalPages = pagination?.last_page || 1;
    const total = pagination?.total || 0;

    const renderPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => onPageChange(i)}
                    className={`join-item btn btn-sm ${i === currentPage ? 'btn-active' : ''}`}
                >
                    {i}
                </button>
            );
        }
        return pages;
    };

    function capitalizeFirstLetter(string) {
        if (!string) return "";
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase().replace(/_/g, ' ');
    }

    function dateFormat ( dateString ) {
        const dateObj = new Date(dateString);
        return dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric'
        });
    };
   
    return (
        <>
        <div className="navbar bg-base-100 gap-8 mt-5">
             <div className="navbar-start">
                {/* Filter */}
                <div className="flex gap-3 items-center">
                    <input 
                        type="text" 
                        placeholder="Search task..." 
                        className="input input-bordered w-64"
                        value={titleFilter}
                        onChange={(e) => onTitleFilterChange(e.target.value)}
                    />
                    <select 
                        className="select select-bordered"
                        value={statusFilter}
                        onChange={(e) => onStatusFilterChange(e.target.value)}
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                    {(titleFilter || statusFilter) && (
                        <button 
                            className="btn btn-sm"
                            onClick={() => {
                                onTitleFilterChange('');
                                onStatusFilterChange('');
                            }}
                        >
                           Clear 
                        </button>
                    )}
                    {isSearching && (
                                <div className="flex justify-center py-2">
                                    <span className="loading loading-spinner loading-sm"></span>
                                </div>
                            )}
                </div>
             </div>
            <div className="navbar-end">
                <button onClick={() => handleOpen('add', null)} className="btn btn-primary">Add Task</button>
            </div>
        </div>
        <div className="overflow-x-auto mt-2">
             
             <table className="table">
                <thead>
                    <tr>
                        <th>Id</th>
                        <th>Title</th>                    
                        <th>Status</th>
                        <th>Due Date</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody className="hover">
                    {data.length > 0 && data.map((task, i) => (
                        <tr key={task.id} className="hover">
                            <th>{task.id}</th>
                            <td>{task.title}</td>                            
                            <td>
                                {capitalizeFirstLetter(task.status)}
                            </td>
                            <td>
                                {dateFormat(task.due_date)}
                            </td>
                            <td>
                                <button className="btn btn-sm" onClick={()=>handleOpen('edit', task, i)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                                    </svg>
                                    Update
                                </button>                            
                                <button className="btn btn-sm ml-2" onClick={() => handleDelete(task.id)}>
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                    </svg>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
        
                </tbody>
            </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center  mt-10">
            <div className="join">
                <button 
                    className="join-item btn btn-sm"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                > « </button>
                {renderPageNumbers()}
                <button 
                    className="join-item btn btn-sm"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                > » </button>
            </div>

            <div className="flex items-center gap-2">                
                <label className="select ml-4">
                    <span className="label">Per page</span>
                    <select 
                        className=""
                        value={perPage}
                        onChange={(e) => onPerPageChange(Number(e.target.value))}
                    >
                        <option value="5">5</option>
                        <option value="10">10</option>
                        <option value="20">20</option>
                        <option value="50">50</option>
                    </select>
                </label>
                <span className="text-sm ml-4  whitespace-nowrap">
                    {total} Total Tasks
                </span>
            </div>
        </div>
        </>
    )
}