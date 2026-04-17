package com.rainbowforest.productcatalogservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class LocalFileStorageService {

    @Value("${app.upload-dir:d:/java-projects/e-commerce-microservices/uploads}")
    private String uploadDir;

    @Value("${app.public-catalog-base-url:http://localhost:8900/api/catalog}")
    private String publicCatalogBaseUrl;

    public String uploadImage(MultipartFile file) throws IOException {
        String normalizedDir = uploadDir.replace("\\", "/");
        if (!normalizedDir.endsWith("/")) normalizedDir = normalizedDir + "/";

        File directory = new File(normalizedDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }

        String fileName = UUID.randomUUID().toString() + extension;
        Path filePath = Paths.get(normalizedDir + fileName);
        Files.write(filePath, file.getBytes());

        // We return the API Gateway mapped URL so clients can access the image seamlessly.
        return publicCatalogBaseUrl + "/products/images/" + fileName;
    }
}
