package com.rainbowforest.productcatalogservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.upload-dir:d:/java-projects/e-commerce-microservices/uploads}")
    private String uploadDir;

    @Override
    public void addResourceHandlers(@NonNull ResourceHandlerRegistry registry) {
        String normalized = uploadDir.replace("\\", "/");
        if (!normalized.endsWith("/")) normalized = normalized + "/";

        // Expose the external uploads directory so it can be served via gateway:
        // http://localhost:8900/api/catalog/products/images/<filename>
        registry.addResourceHandler("/products/images/**")
                .addResourceLocations("file:" + normalized);
    }
}
