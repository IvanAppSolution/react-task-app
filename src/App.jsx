import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import TableList from "../components/TableList";
import ModalForm from "../components/ModalForm";
import api from "./axios";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  const queryClient = useQueryClient();
  const [user] = useState({id: 1});
  const [isOpen, setIsOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [task, setTask] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [titleFilter, setTitleFilter] = useState('');
  const [debouncedTitle, setDebouncedTitle] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Fetch tasks using useQuery
  const { data: paginationData, isLoading, isFetching } = useQuery({
    queryKey: ['tasks', user.id, currentPage, perPage, debouncedTitle, statusFilter],
    queryFn: async () => {
      let url = `/api/tasks?user_id=${user.id}&page=${currentPage}&per_page=${perPage}`;
      if (debouncedTitle) url += `&title=${encodeURIComponent(debouncedTitle)}`;
      if (statusFilter) url += `&status=${statusFilter}`;
      const response = await api.get(url);
      return response.data;
    },
    placeholderData: (previousData) => previousData,
    staleTime: 30000,
  });

  const tasks = paginationData?.data || [];

  // Add task mutation
  const addTaskMutation = useMutation({
    mutationFn: async (newTask) => {
      const response = await api.post('/api/tasks', newTask);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Successfully added");
      setIsOpen(false);
    },
    onError: () => {
      toast.error("Error while saving");
    },
  });

  // Update task
  const updateTaskMutation = useMutation({
    mutationFn: async (taskData) => {
      const response = await api.put(`/api/tasks/${taskData.id}`, taskData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Successfully updated");
      setIsOpen(false);
    },
    onError: () => {
      toast.error("Error while saving");
    },
  });

  // Delete task
  const deleteTaskMutation = useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/api/tasks/${id}?user_id=${user.id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Successfully deleted");
    },
    onError: () => {
      toast.error("Error while deleting");
    },
  });

  // Debounce title filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTitle(titleFilter);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [titleFilter]);

  const handleOpen = (mode, selectedTask = null) => {
    setModalMode(mode);
    setIsOpen(true);
    setTask(selectedTask);
  };

  const handleSubmit = (taskData) => {
    if (modalMode === 'add') {
      addTaskMutation.mutate(taskData);
      setModalMode('add');
    } else {
      updateTaskMutation.mutate(taskData);
    }
  };

  const handleDelete = (id) => {
    const confirm = window.confirm("Are you sure to delete?");
    if (confirm) {
      deleteTaskMutation.mutate(id);
    }
  };

  if (isLoading) {
    return <div className="flex h-screen"><div class="flex h-1/2 w-full items-center justify-center"><span className="loading loading-spinner loading-xl"></span></div></div>;
  }

  return (
    <>
      <div className="py-10 px-10">
        <h1 className="text-2xl pl-2">Tasks</h1>
        <TableList 
          data={tasks} 
          handleOpen={handleOpen} 
          handleDelete={handleDelete}
          pagination={paginationData}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          perPage={perPage}
          onPerPageChange={(newPerPage) => {
            setPerPage(newPerPage);
            setCurrentPage(1);
          }}
          titleFilter={titleFilter}
          onTitleFilterChange={setTitleFilter}
          statusFilter={statusFilter}
          onStatusFilterChange={(value) => {
            setStatusFilter(value);
            setCurrentPage(1);
          }}
          isSearching={isFetching || isLoading}
        />
        <ModalForm 
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          mode={modalMode}
          handleSubmit={handleSubmit}
          user={user}
          task={task}
          isLoading={isLoading}
        />
        <ToastContainer position="bottom-right" />
      </div>
    </>
  );
}

export default App
