import { API_PATHS } from "./apiPaths";
import axiosInstance from "./axiosInstance";

const uploadImage = async (imageFile) => {
  const formData = new FormData();
  formData.append("image", imageFile);
  const response = await axiosInstance.post(API_PATHS.IMAGE.UPLOAD_IMAGE, formData);
  return response.data;
};

export default uploadImage;
