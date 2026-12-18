<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('projects')) {
            Schema::create('projects', function (Blueprint $table) {
                $table->string('id', 80)->primary();
                $table->string('slug', 120);
                $table->string('filter', 20)->default('ai');
                $table->string('title', 160);
                $table->string('subtitle', 200);
                $table->string('category', 200)->default('');
                $table->text('summary');
                $table->string('deliverables', 350)->default('');
                $table->jsonb('metrics')->default('[]');
                $table->string('image', 300)->nullable();
                $table->string('project_url', 350)->default('');
                $table->integer('sort_order')->default(0)->index();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('experiences')) {
            Schema::create('experiences', function (Blueprint $table) {
                $table->string('id', 80)->primary();
                $table->string('org', 140);
                $table->string('role', 180);
                $table->text('summary');
                $table->string('icon', 30)->default('hex');
                $table->string('logo', 300)->nullable();
                $table->string('logo_alt', 180)->default('');
                $table->integer('sort_order')->default(0)->index();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('skills')) {
            Schema::create('skills', function (Blueprint $table) {
                $table->string('id', 80)->primary();
                $table->string('title', 120);
                $table->text('description');
                $table->string('icon', 30)->default('dev');
                $table->integer('sort_order')->default(0)->index();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('contact_messages')) {
            Schema::create('contact_messages', function (Blueprint $table) {
                $table->id();
                $table->string('name', 120);
                $table->string('email', 160);
                $table->text('message');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_messages');
        Schema::dropIfExists('skills');
        Schema::dropIfExists('experiences');
        Schema::dropIfExists('projects');
    }
};
