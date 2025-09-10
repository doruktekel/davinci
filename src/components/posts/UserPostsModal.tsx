import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUsers } from "../../hooks/useUserQueries";
import { usePostsByUser } from "../../hooks/usePostQueries";
import { LoadingSpinner } from "../LoadingSpinner";
import { ErrorMessage } from "../ErrorMessage";
import type { Post } from "../../types/postTypes";

interface UserPostsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number | null;
  onEditPost: (post: Post) => void;
  onDeletePost: (id: number) => void;
}

export const UserPostsModal: React.FC<UserPostsModalProps> = ({
  isOpen,
  onClose,
  userId,
  onEditPost,
  onDeletePost,
}) => {
  const { data: posts, isLoading, error } = usePostsByUser(userId || 0);
  const { data: users } = useUsers();

  const user = users?.find((u) => u.id === userId);

  const handleEditPost = (post: Post) => {
    onEditPost(post);
    onClose();
  };

  const handleDeletePost = (postId: number) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      onDeletePost(postId);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && userId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Posts by {user?.name || `User #${userId}`}
                </h2>
                <p className="text-gray-600">
                  {user?.email} • {posts?.length || 0} posts
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </motion.button>
            </div>

            {isLoading && <LoadingSpinner />}
            {error && <ErrorMessage message={error.message} />}

            {posts && posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {posts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 rounded-lg p-4 border hover:border-green-300 transition-colors"
                  >
                    <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {post.body}
                    </p>
                    <div className="flex space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEditPost(post)}
                        className="flex-1 bg-green-500 text-white py-1 px-3 rounded text-sm hover:bg-green-600 transition-colors"
                      >
                        Edit
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDeletePost(post.id)}
                        className="flex-1 bg-red-500 text-white py-1 px-3 rounded text-sm hover:bg-red-600 transition-colors"
                      >
                        Delete
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              !isLoading && (
                <div className="text-center py-8">
                  <p className="text-gray-500">No posts found for this user.</p>
                </div>
              )
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
