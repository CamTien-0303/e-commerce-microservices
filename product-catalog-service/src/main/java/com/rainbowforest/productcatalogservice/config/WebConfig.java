package com.rainbowforest.productcatalogservice.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Expose the external "uploads" directory so it can be served locally.
        // We use "file:/" so it points to absolute directory on disk.
        registry.addResourceHandler("/products/images/**")
                .addResourceLocations("file:///d:/java-projects/e-commerce-microservices/uploads/");
    }
}
